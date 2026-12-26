import { randomUUID } from 'node:crypto';
import { Op, type Transaction } from 'sequelize';
import type { ActionFailureReason } from '$lib/game/actionFailure';
import { sequelize } from '$lib/db/sequelize';
import { Building } from '$lib/db/model/building';
import { Character } from '$lib/db/model/character';
import { Plot } from '$lib/db/model/plot';
import { Region } from '$lib/db/model/region';
import * as treasuryService from '$lib/server/service/treasuryService';
import type { Kassenabfluss } from '$lib/server/service/treasuryService';
import { BuildingStock, ShopOffer } from '$lib/db/model/shop';
import { acceptedGoods } from '$lib/game/building.logic';
import { buy, offer as offerLogic, type ShopKind, shopKindFor } from '$lib/game/trade.logic';
import { getItemTemplate } from '$lib/model/itemTemplate';
import * as buildingService from '$lib/server/service/buildingService';
import * as characterService from '$lib/server/service/characterService';
import * as lawService from '$lib/server/service/lawService';
import * as nameService from '$lib/server/service/nameService';
import * as needService from '$lib/server/service/needService';
import * as regionService from '$lib/server/service/regionService';
import * as worldService from '$lib/server/service/worldService';

/**
 * Handel: Lager, Preisschilder und Käufe.
 *
 * **Jedes Handelshaus ist zugleich Verkaufsstelle** — der Marktplatz ist deshalb kein
 * zweites System, sondern ein öffentliches Gebäude mit einer anderen Regel darüber, wer
 * dort ein Preisschild aushängen darf. Eine Tabelle, zwei Regeln.
 */

export type TradeResult = { ok: true } | { ok: false; reason: ActionFailureReason };

/** Die Vorlage, an der ein Gebäude als Marktplatz zu erkennen ist. */
export const MARKET_OPTION_ID = 6;

async function alsLaden(buildingId: string): Promise<
	| {
			id: string;
			ownerType: string;
			ownerCharacterId: string | null;
			isMarket: boolean;
			/**
			 * **Die Stadt zum Laden, nicht die Fläche, auf der er steht** (5.94, Punkt 112).
			 *
			 * Hier stand bis dahin die rohe Region des Grundstücks, und für eine Werkstatt am
			 * Markt ist das dasselbe. Für einen **Pachthof** ist es das nicht: Der steht auf
			 * einer Abbaufläche im Umland, und dort hat nie jemand ein Gesetz erlassen. Wer
			 * aus seinem Hof verkaufte, zahlte deshalb weder Verkaufssteuer noch Standgeld —
			 * beide Sätze fielen auf null zurück, während dieselbe Ware aus einer Werkstatt
			 * in der Stadt besteuert wurde.
			 *
			 * Dieselbe Verwechslung wie in Punkt 65 beim Zehnt, und dieselbe Antwort:
			 * `cityOf`. Sie steht **einmal** hier und nicht viermal an den Aufrufstellen —
			 * der Satz muss dort nachgeschlagen werden, wo er auch hingebucht wird, sonst
			 * laufen die beiden auseinander.
			 */
			cityId: string | null;
	  }
	| undefined
> {
	const gebaeude = await buildingService.getBuilding(buildingId);
	if (!gebaeude) return undefined;

	const grundstueck = gebaeude.plotId ? await Plot.findByPk(gebaeude.plotId) : null;
	const regionId: string | null = grundstueck?.dataValues.RegionId ?? null;
	return {
		id: gebaeude.id,
		ownerType: gebaeude.ownerType,
		ownerCharacterId: gebaeude.ownerCharacterId,
		isMarket: gebaeude.optionId === MARKET_OPTION_ID,
		// Eine Abfrage je Laden, und für eine Stadtfläche ist es genau eine: `cityOf`
		// erkennt eine Stadt an ihrem Typ und sucht dann keinen Weg mehr (Punkt 67).
		cityId: regionId === null ? null : await regionService.cityOf(regionId)
	};
}

// --- Das Lager -----------------------------------------------------------------------

/**
 * Ware zwischen eigenem Inventar und Betriebslager bewegen.
 *
 * Nur der Eigentümer, und nur in seinem eigenen Betrieb: Ein fremdes Lager zu füllen
 * wäre ein Geschenk, es zu leeren ein Diebstahl.
 */
export async function moveToStock(
	characterId: string,
	buildingId: string,
	itemId: string,
	quantity: number
): Promise<TradeResult> {
	if (!Number.isInteger(quantity) || quantity === 0) {
		return { ok: false, reason: 'NOTHING_TO_DO' };
	}

	const laden = await alsLaden(buildingId);
	if (!laden || laden.ownerCharacterId !== characterId) {
		return { ok: false, reason: 'PLOT_NOT_OWNED' };
	}

	// Herausnehmen geht immer: Was schon im Lager liegt, soll dort nicht festsitzen.
	if (quantity > 0 && !(await nimmtAuf(buildingId, itemId))) {
		return { ok: false, reason: 'WRONG_GOODS' };
	}

	return sequelize.transaction(async (t: Transaction) => {
		// Einlegen: erst aus dem Inventar nehmen, dann ins Lager. Auslagern andersherum.
		if (quantity > 0) {
			if (!(await needService.changeStock(characterId, itemId, -quantity, t))) {
				return { ok: false, reason: 'NOT_IN_STOCK' } as const;
			}
			await changeBuildingStock(buildingId, itemId, quantity, t);
		} else {
			// **Auslagern kann jetzt auch am Inventar scheitern** (5.33) — deshalb beide
			// Fragen vorweg und die Buchungen danach. Eine Transaktion, die mit einer
			// Fehlermeldung zurückkehrt, wird trotzdem festgeschrieben: Wer zwischendrin
			// abbricht, hat die Ware zweimal oder gar nicht.
			const menge: number = -quantity;
			if (!(await buildingHasStock(buildingId, [{ itemId, quantity: menge }], t))) {
				return { ok: false, reason: 'NOT_IN_STOCK' } as const;
			}
			if (!(await needService.changeStock(characterId, itemId, menge, t))) {
				return { ok: false, reason: 'INVENTORY_FULL' } as const;
			}
			await changeBuildingStock(buildingId, itemId, quantity, t);
		}
		return { ok: true } as const;
	});
}

/** Legt etwas ins Betriebslager oder nimmt es heraus. Leere Zeilen verschwinden. */
export async function changeBuildingStock(
	buildingId: string,
	itemId: string,
	delta: number,
	t: Transaction
): Promise<boolean> {
	const zeile = await BuildingStock.findOne({
		where: { BuildingId: buildingId, itemId },
		transaction: t,
		lock: t.LOCK.UPDATE
	});
	const nachher: number = (zeile?.dataValues.quantity ?? 0) + delta;
	if (nachher < 0) return false;

	if (nachher === 0) {
		if (zeile) {
			await BuildingStock.destroy({
				where: { BuildingId: buildingId, itemId },
				transaction: t
			});
		}
		return true;
	}

	await BuildingStock.upsert(
		{ BuildingId: buildingId, itemId, quantity: nachher },
		{ transaction: t }
	);
	return true;
}

/** Nimmt dieses Haus die Ware an (`acceptedGoods`)? */
async function nimmtAuf(buildingId: string, itemId: string): Promise<boolean> {
	const haus = await buildingService.getBuilding(buildingId);
	const vorlage = haus ? buildingService.getBuildingOption(haus.optionId) : undefined;
	if (!vorlage) return false;
	const waren: string[] | null = acceptedGoods(vorlage);
	return waren === null || waren.includes(itemId);
}

/**
 * Ware von einem eigenen Haus ins andere bringen (0.8.0).
 *
 * **Bis hierher führte der Weg nur über das Inventar**, und das fasst wenig. Das Holz der
 * Ernte liegt auf dem Hof, die Zimmerei bot aber nur an, was einer bei sich trug. Hergestellt
 * wird schon seit 5.25 aus allem, was einem gehört; hier geht es darum, die Ware dort
 * liegen zu haben, wo man sie sehen und verkaufen will.
 *
 * Kostet nichts: Wie die Herstellung aus fernen Lagern kennt auch dieser Weg keine Entfernung.
 */
export async function moveBetweenBuildings(
	characterId: string,
	fromBuildingId: string,
	toBuildingId: string,
	itemId: string,
	quantity: number
): Promise<TradeResult> {
	if (!Number.isInteger(quantity) || quantity < 1 || fromBuildingId === toBuildingId) {
		return { ok: false, reason: 'NOTHING_TO_DO' };
	}

	const [von, nach] = await Promise.all([alsLaden(fromBuildingId), alsLaden(toBuildingId)]);
	if (von?.ownerCharacterId !== characterId || nach?.ownerCharacterId !== characterId) {
		return { ok: false, reason: 'PLOT_NOT_OWNED' };
	}
	if (!(await nimmtAuf(toBuildingId, itemId))) return { ok: false, reason: 'WRONG_GOODS' };

	return sequelize.transaction(async (t: Transaction) => {
		if (!(await changeBuildingStock(fromBuildingId, itemId, -quantity, t))) {
			return { ok: false, reason: 'NOT_IN_STOCK' } as const;
		}
		await changeBuildingStock(toBuildingId, itemId, quantity, t);
		return { ok: true } as const;
	});
}

export interface StockElsewhere {
	buildingId: string;
	buildingName: string;
	itemId: string;
	name: string;
	quantity: number;
}

/**
 * Was in den anderen eigenen Häusern liegt und dieser Betrieb gebrauchen kann (0.8.0).
 *
 * Nur für Handwerksbetriebe: Bei allem anderen gibt es keine Antwort darauf, was es braucht.
 */
export async function getStockElsewhere(
	characterId: string,
	buildingId: string
): Promise<StockElsewhere[]> {
	const hier = await buildingService.getBuilding(buildingId);
	const vorlage = hier ? buildingService.getBuildingOption(hier.optionId) : undefined;
	const waren: string[] | null = vorlage ? acceptedGoods(vorlage) : null;
	if (waren === null) return [];

	const treffer: StockElsewhere[] = [];
	for (const haus of await buildingService.getBuildingsOfCharacter(characterId)) {
		if (haus.id === buildingId) continue;
		for (const posten of await getBuildingStock(haus.id)) {
			if (!waren.includes(posten.itemId)) continue;
			treffer.push({
				buildingId: haus.id,
				buildingName: haus.name,
				itemId: posten.itemId,
				name: posten.name,
				quantity: posten.quantity
			});
		}
	}
	return treffer;
}

/**
 * Liegt im Betriebslager, was ein Rezept verlangt — alles davon?
 *
 * **Erst fragen, dann nehmen.** `changeBuildingStock` gibt zwar `false` zurück, wenn eine
 * Zutat fehlt, aber da sind die vorherigen schon aus dem Lager. Wer bei der dritten Zutat
 * abbricht, hat zwei verbraucht und nichts hergestellt — und in einer Transaktion, die
 * hinterher trotzdem festgeschrieben wird, bleibt genau das stehen. Deshalb diese Frage
 * vorweg: Sie rührt nichts an.
 */
export async function buildingHasStock(
	buildingId: string,
	needed: { itemId: string; quantity: number }[],
	t: Transaction
): Promise<boolean> {
	for (const posten of needed) {
		if (posten.quantity <= 0) continue;
		const zeile = await BuildingStock.findOne({
			where: { BuildingId: buildingId, itemId: posten.itemId },
			transaction: t
		});
		if ((zeile?.dataValues.quantity ?? 0) < posten.quantity) return false;
	}
	return true;
}

/**
 * Was einer besitzt — im Inventar **und** in allen seinen Häusern (5.25, Punkt 72).
 *
 * **Seit Ware dort liegt, wo sie entsteht, liegt sie selten dort, wo sie gebraucht wird.**
 * Die Ernte fällt auf dem Hof an, verarbeitet wird in der Werkstatt, gebaut auf dem
 * Grundstück — drei Orte, ein Besitzer. Vorher suchte jede dieser Stellen nur an je einem
 * Ort, und im Messlauf lagen 512 Stämme im Hof, während die Zimmerei desselben Menschen
 * stillstand.
 *
 * **Das ist bewusst eine Vereinfachung**, und sie sei benannt: Ein Handwerker greift
 * hiermit auf Holz zu, das eine Wegstunde entfernt liegt. Solange Entfernungen im Spiel
 * nichts kosten, ist der Lagerort ohnehin eine Frage der Buchung — es gibt heute keine
 * Regel, die einen Weg bezahlt. Sobald es sie gibt (Punkt 31, die Karte als
 * Sechseckraster), gehört diese Stelle als erste überarbeitet: Dann wird aus dem
 * Fernzugriff ein Fuhrwerk.
 */
export async function getOwnedStock(
	characterId: string,
	/** Der Tick, wenn ihn der Aufrufer kennt — sonst wird die Weltzeit nachgeschlagen. */
	tick?: number
): Promise<Map<string, number>> {
	const vorrat = new Map<string, number>();

	for (const posten of await needService.getStock(characterId)) {
		vorrat.set(posten.itemId, (vorrat.get(posten.itemId) ?? 0) + posten.quantity);
	}
	for (const haus of await buildingService.getBuildingsOfCharacter(characterId, tick)) {
		for (const posten of await getBuildingStock(haus.id)) {
			vorrat.set(posten.itemId, (vorrat.get(posten.itemId) ?? 0) + posten.quantity);
		}
	}
	return vorrat;
}

/**
 * Etwas aus dem eigenen Besitz verbrauchen — woher auch immer.
 *
 * **Das Inventar zuerst**, dann die Häuser: Was einer bei sich trägt, ist am schnellsten zur
 * Hand, und so bleibt in den Lagern liegen, was zum Verkauf gedacht ist. Gibt `false`
 * zurück, wenn es insgesamt nicht reicht — dann wurde nichts angerührt, denn der Aufrufer
 * steckt in einer Transaktion.
 */
export async function consumeOwned(
	characterId: string,
	itemId: string,
	quantity: number,
	t: Transaction
): Promise<boolean> {
	if (quantity <= 0) return true;
	if (((await getOwnedStock(characterId)).get(itemId) ?? 0) < quantity) return false;

	let offen: number = quantity;

	const inventar: number =
		(await needService.getStock(characterId)).find((posten) => posten.itemId === itemId)
			?.quantity ?? 0;
	const ausDemInventar: number = Math.min(inventar, offen);
	if (ausDemInventar > 0) {
		await needService.changeStock(characterId, itemId, -ausDemInventar, t);
		offen -= ausDemInventar;
	}

	for (const haus of await buildingService.getBuildingsOfCharacter(characterId)) {
		if (offen === 0) break;
		const imLager: number =
			(await getBuildingStock(haus.id)).find((posten) => posten.itemId === itemId)?.quantity ?? 0;
		const daraus: number = Math.min(imLager, offen);
		if (daraus > 0) {
			await changeBuildingStock(haus.id, itemId, -daraus, t);
			offen -= daraus;
		}
	}
	return offen === 0;
}

export interface StockLine {
	itemId: string;
	name: string;
	quantity: number;
}

export async function getBuildingStock(buildingId: string): Promise<StockLine[]> {
	const alle = await BuildingStock.findAll({ where: { BuildingId: buildingId } });

	const lager: StockLine[] = [];
	for (const zeile of alle) {
		const vorlage = getItemTemplate(zeile.dataValues.itemId);
		if (!vorlage) continue;
		lager.push({ itemId: vorlage.itemId, name: vorlage.name, quantity: zeile.dataValues.quantity });
	}
	return lager;
}

// --- Preisschilder -------------------------------------------------------------------

/**
 * Ein Angebot aushängen.
 *
 * Die Ware wandert dabei ins Angebot: im eigenen Laden aus dem Betriebslager, am Markt
 * aus der eigenen Habe. Das Standgeld geht an die Stadt.
 */
export async function placeOffer(
	sellerId: string,
	buildingId: string,
	itemId: string,
	quantity: number,
	pricePerUnit: number
): Promise<TradeResult> {
	const laden = await alsLaden(buildingId);
	if (!laden) return { ok: false, reason: 'NOT_FOR_SALE' };
	if (!getItemTemplate(itemId)) return { ok: false, reason: 'NOT_FOR_SALE' };

	const art: ShopKind = shopKindFor(laden, sellerId);
	const tick: number = await worldService.currentTick();
	// Der Satz ist ein Gesetz, kein Literal — der Buergermeister kann ihn verschoben haben.
	const standgeld: number = laden.cityId ? await lawService.rate(laden.cityId, 'STALL_FEE') : 0;

	return sequelize.transaction(async (t: Transaction) => {
		const verkaeufer = await characterService.loadForAction(sellerId, tick, t);
		if (!verkaeufer) return { ok: false, reason: 'NO_SUCH_PERSON' } as const;
		// Verkauft auch (0.18.0): Den Stand schlägt auf, wer am Markt steht.
		if (laden.cityId && laden.cityId !== characterService.whereabouts(verkaeufer.dataValues)) {
			return { ok: false, reason: 'WRONG_REGION' } as const;
		}

		// **Am Markt verkauft einer aus allem, was ihm gehört** (5.67) — im eigenen Laden
		// nur aus dessen Lager.
		//
		// Der Unterschied ist keine Willkür: Ein Laden verkauft, was in ihm liegt; ein
		// Marktstand verkauft, was sein Betreiber herbeischafft. Bis hierher stand für den
		// Stand das **Inventar**, und das war die halbe Regel von 5.25: Besitz zählt aus
		// Inventar und allen Häusern, wenn er verbraucht (`consumeOwned`) oder verarbeitet
		// (`getOwnedStock`) wird — nur beim Verkaufen zählte er nicht.
		//
		// Was daraus wurde, stand im Messlauf: 3082 Stämme im Hof eines Mannes ohne
		// Werkstatt, für den Markt unsichtbar, ohne jeden Ausgang. Rohstoff, der nur noch
		// als Zutat der eigenen Werkstatt aus dem Lager kam — und wessen Werkstatt zur
		// Ruine fiel, dessen Ernte war für immer tot.
		const vorrat: number =
			art === 'MARKET'
				? ((await getOwnedStock(sellerId)).get(itemId) ?? 0)
				: ((await getBuildingStock(buildingId)).find((p) => p.itemId === itemId)?.quantity ?? 0);

		// **Gleiche Ware, gleicher Preis, gleicher Ort: aufstocken statt danebenhängen.**
		// Sonst steht am Ende ein Dutzend Schilder mit demselben Text — für Käufer eine
		// Liste, die man durchblättern muss, und für den Verkäufer keine Übersicht mehr.
		// Bei einem anderen Preis entsteht ein eigenes Angebot: Das ist eine andere
		// Aussage und keine Nachlieferung.
		const bestehendes = await ShopOffer.findOne({
			where: { BuildingId: buildingId, SellerCharacterId: sellerId, itemId, pricePerUnit },
			transaction: t,
			lock: t.LOCK.UPDATE
		});

		// **Der Stand ist gemietet, nicht die Ware.** Wer nachlegt, zahlt nicht noch einmal
		// — das Gesetz nennt es „was ein Stand am Markt je Angebot kostet", und ein
		// aufgestocktes Schild ist dasselbe Angebot.
		//
		// Ohne diese Unterscheidung war das Standgeld eine Falle für genau den, dem die
		// Ware liegen blieb: Im Messlauf zu 5.18 erntete ein Pächter Tick für Tick Holz,
		// legte es nach und zahlte jedes Mal zwei Münzen. Nach vierzig Spieljahren lagen
		// 2857 Stämme am Markt, und ihr Besitzer war mit 22 Münzen der ärmste Mann der
		// Stadt. Wer nichts verkauft, soll nichts verdienen — arm werden soll er daran
		// nicht.
		const faellig: number = bestehendes ? 0 : standgeld;

		const geplant = offerLogic(
			{ money: verkaeufer.dataValues.money },
			art,
			vorrat,
			quantity,
			pricePerUnit,
			faellig
		);
		if (!geplant.ok) return geplant;

		if (art === 'MARKET') {
			// `consumeOwned` nimmt das Inventar zuerst und die Häuser danach — so bleibt am
			// Ende in den Lagern liegen, was ohnehin dort hingehört.
			//
			// **Der Rückweg ist enger als der Hinweg**, und das sei benannt: `withdrawOffer`
			// legt ein zurückgezogenes Marktangebot ins Inventar, nicht dorthin, wo die Ware
			// herkam. Wer zweitausend Stämme aus dem Hof anbietet, bekommt sie nicht in die
			// Kammer zurück — das Schild bleibt dann hängen (`INVENTORY_FULL`, 5.33). Das
			// ist die mildere Hälfte des Tauschs: Vorher war die Ware gar nicht erst
			// verkäuflich.
			if (!(await consumeOwned(sellerId, itemId, quantity, t))) {
				return { ok: false, reason: 'NOT_IN_STOCK' } as const;
			}
		} else {
			await changeBuildingStock(buildingId, itemId, -quantity, t);
		}

		if (geplant.fee > 0) {
			await verkaeufer.update({ money: geplant.sellerMoney }, { transaction: t });
			if (laden.cityId) {
				await treasuryService.einnehmen(laden.cityId, geplant.fee, 'STALL_FEE', t);
			}
		}

		if (bestehendes) {
			await bestehendes.update(
				{ quantity: bestehendes.dataValues.quantity + quantity },
				{ transaction: t }
			);
		} else {
			await ShopOffer.create(
				{
					id: randomUUID(),
					BuildingId: buildingId,
					SellerCharacterId: sellerId,
					itemId,
					quantity,
					pricePerUnit
				},
				{ transaction: t }
			);
		}
		return { ok: true } as const;
	});
}

/** Ein Angebot zurückziehen — die Ware geht dahin zurück, wo sie herkam. */
/** Das erste eigene Haus, das die Ware annimmt — Wohnhaus und Hof vor dem Handwerk. */
async function zuruecklegenIn(characterId: string, itemId: string): Promise<string | undefined> {
	const eigene = await buildingService.getBuildingsOfCharacter(characterId);
	const passend = eigene.filter((haus) => {
		const vorlage = buildingService.getBuildingOption(haus.optionId);
		const waren: string[] | null = vorlage ? acceptedGoods(vorlage) : [];
		return waren === null || waren.includes(itemId);
	});
	const offen = (haus: { optionId: number }): boolean =>
		acceptedGoods(buildingService.getBuildingOption(haus.optionId)!) === null;
	return (passend.find(offen) ?? passend[0])?.id;
}

export async function withdrawOffer(sellerId: string, offerId: string): Promise<TradeResult> {
	return sequelize.transaction(async (t: Transaction) => {
		const angebot = await ShopOffer.findByPk(offerId, { transaction: t, lock: t.LOCK.UPDATE });
		if (!angebot || angebot.dataValues.SellerCharacterId !== sellerId) {
			return { ok: false, reason: 'PLOT_NOT_OWNED' } as const;
		}

		const laden = await alsLaden(angebot.dataValues.BuildingId);
		if (laden && shopKindFor(laden, sellerId) === 'OWN') {
			await changeBuildingStock(
				angebot.dataValues.BuildingId,
				angebot.dataValues.itemId,
				angebot.dataValues.quantity,
				t
			);
		} else {
			// **Das Angebot bleibt hängen, wenn das Inventar nicht reicht** (5.33). Ware
			// verschwinden zu lassen wäre schlimmer als ein Preisschild, das noch einen Tag
			// länger hängt — und der Ausweg steht daneben: erst etwas einlagern oder essen.
			//
			// **Und dann ins eigene Haus** (0.8.0, Punkt 94). Seit 5.67 kann die Ware aus einem
			// Lager stammen, zurück führte aber nur der Weg ins Inventar: Wer zweitausend
			// Stämme aus dem Hof anbot, bekam das Schild nicht mehr ab. Wohin genau, merkt sich
			// das Angebot nicht; ein Haus, das die Ware annimmt, tut es, solange Entfernungen
			// nichts kosten.
			const itemId: string = angebot.dataValues.itemId;
			const menge: number = angebot.dataValues.quantity;
			if (!(await needService.changeStock(sellerId, itemId, menge, t))) {
				const lager = await zuruecklegenIn(sellerId, itemId);
				if (!lager) return { ok: false, reason: 'INVENTORY_FULL' } as const;
				await changeBuildingStock(lager, itemId, menge, t);
			}
		}

		await angebot.destroy({ transaction: t });
		return { ok: true } as const;
	});
}

// --- Kaufen --------------------------------------------------------------------------

export async function buyFromOffer(
	buyerId: string,
	offerId: string,
	wanted: number
): Promise<TradeResult> {
	const tick: number = await worldService.currentTick();

	return sequelize.transaction(async (t: Transaction) => {
		const angebot = await ShopOffer.findByPk(offerId, { transaction: t, lock: t.LOCK.UPDATE });
		if (!angebot) return { ok: false, reason: 'NOT_FOR_SALE' } as const;

		const kaeufer = await characterService.loadForAction(buyerId, tick, t);
		if (!kaeufer) return { ok: false, reason: 'NO_SUCH_PERSON' } as const;

		const laden = await alsLaden(angebot.dataValues.BuildingId);
		// **Gekauft wird vor Ort** (0.18.0, Punkt 41) — wer reist, kauft dort, wo er ankommt.
		if (laden?.cityId && laden.cityId !== characterService.whereabouts(kaeufer.dataValues)) {
			return { ok: false, reason: 'WRONG_REGION' } as const;
		}
		const steuersatz: number = laden?.cityId
			? await lawService.rate(laden.cityId, 'SALES_TAX', t)
			: 0;

		const ergebnis = buy(
			{ id: buyerId, money: kaeufer.dataValues.money },
			{
				sellerId: angebot.dataValues.SellerCharacterId,
				quantity: angebot.dataValues.quantity,
				pricePerUnit: angebot.dataValues.pricePerUnit
			},
			wanted,
			steuersatz
		);
		if (!ergebnis.ok) return ergebnis;

		// **Die Ware zuerst.** Passt sie nicht ins Inventar des Käufers, findet der Kauf
		// nicht statt — und zwar bevor Geld geflossen ist. Eine Transaktion, die mit einer
		// Fehlermeldung zurückkehrt, wird trotzdem festgeschrieben; wer hier erst zahlt
		// und dann prüft, hat einen Käufer ohne Ware und ohne Münzen.
		if (!(await needService.changeStock(buyerId, angebot.dataValues.itemId, wanted, t))) {
			return { ok: false, reason: 'INVENTORY_FULL' } as const;
		}

		await kaeufer.update({ money: ergebnis.buyerMoney }, { transaction: t });
		await Character.increment('money', {
			by: ergebnis.total,
			where: { id: angebot.dataValues.SellerCharacterId },
			transaction: t
		});
		// Der Verkäufer bekommt, was am Schild steht; die Steuer zahlt der Käufer obendrauf.
		if (ergebnis.tax > 0 && laden?.cityId) {
			await treasuryService.einnehmen(laden.cityId, ergebnis.tax, 'SALES_TAX', t);
		}

		// Ein leeres Angebot verschwindet — wie Beziehungen und Vorräte, die auf null
		// fallen.
		if (ergebnis.remaining === 0) {
			await angebot.destroy({ transaction: t });
		} else {
			await angebot.update({ quantity: ergebnis.remaining }, { transaction: t });
		}
		return { ok: true } as const;
	});
}

/**
 * Die Stadt kauft Nahrung für ein Haus — aus der Kasse, zum billigsten Angebot (0.7.0).
 *
 * **Keine Handelssteuer:** Sie ginge aus der Kasse in dieselbe Kasse. Das Geld kommt beim
 * Verkäufer an und damit in der Stadt: Ein Bäcker, dem das Waisenhaus Brot abkauft, kann
 * wieder Korn und Löhne zahlen.
 *
 * Gekauft wird, was die Kasse hergibt. Ist sie leer oder der Markt, bleibt es bei weniger;
 * das sieht der Aufrufer am Ergebnis.
 *
 * **Seit 0.11.0 auch für die Armenspeisung** — mit eigenem Posten im Kassenbuch und einer
 * Obergrenze: Sie darf nur ausgeben, was über der Rücklage liegt.
 */
export async function cityBuysFood(
	regionId: string,
	buildingId: string,
	itemId: string,
	wanted: number,
	grund: Kassenabfluss = 'ORPHAN_CARE',
	budget: number = Infinity
): Promise<{ bought: number; spent: number }> {
	let bought: number = 0;
	let spent: number = 0;

	while (bought < wanted) {
		const billigstes = await cheapestOffer(regionId, itemId);
		if (!billigstes) break;

		const menge: number = await sequelize.transaction(async (t: Transaction) => {
			const angebot = await ShopOffer.findByPk(billigstes.id, {
				transaction: t,
				lock: t.LOCK.UPDATE
			});
			if (!angebot) return 0;

			const stadt = await Region.findByPk(regionId, { transaction: t, lock: t.LOCK.UPDATE });
			const preis: number = angebot.dataValues.pricePerUnit;
			const verfuegbar: number = Math.min(stadt?.dataValues.treasury ?? 0, budget - spent);
			const leistbar: number = preis > 0 ? Math.floor(verfuegbar / preis) : 0;
			const stueck: number = Math.min(wanted - bought, angebot.dataValues.quantity, leistbar);
			if (stueck <= 0) return 0;

			await changeBuildingStock(buildingId, itemId, stueck, t);
			await treasuryService.ausgeben(regionId, stueck * preis, grund, t);
			await Character.increment('money', {
				by: stueck * preis,
				where: { id: angebot.dataValues.SellerCharacterId },
				transaction: t
			});
			if (stueck === angebot.dataValues.quantity) await angebot.destroy({ transaction: t });
			else {
				await angebot.update(
					{ quantity: angebot.dataValues.quantity - stueck },
					{ transaction: t }
				);
			}
			spent += stueck * preis;
			return stueck;
		});
		if (menge === 0) break;
		bought += menge;
	}
	return { bought, spent };
}

// --- Anzeigen ------------------------------------------------------------------------

export interface OfferOnList {
	id: string;
	itemId: string;
	itemName: string;
	quantity: number;
	pricePerUnit: number;
	sellerId: string;
	sellerName: string;
	buildingId: string;
	buildingName: string;
	mine: boolean;
}

/** Alle Angebote eines Gebäudes. */
export async function getOffersAt(buildingId: string, viewerId?: string): Promise<OfferOnList[]> {
	return zuListe(await ShopOffer.findAll({ where: { BuildingId: buildingId } }), viewerId);
}

/**
 * Alles, was in dieser Stadt zu haben ist — über alle Läden und den Markt hinweg.
 *
 * Der Preisvergleich ist der halbe Handel: Wer nicht sieht, was der Nachbar nimmt, kann
 * seinen eigenen Preis nicht setzen.
 */
export async function getOffersInRegion(
	regionId: string,
	viewerId?: string
): Promise<OfferOnList[]> {
	const gebaeude = await Building.findAll({
		include: [{ model: Plot, as: 'plot', where: { RegionId: regionId }, required: true }]
	});
	const ids: string[] = gebaeude.map((g) => g.dataValues.id);
	if (ids.length === 0) return [];

	const angebote = await ShopOffer.findAll({
		where: { BuildingId: { [Op.in]: ids } },
		order: [['pricePerUnit', 'ASC']]
	});
	return zuListe(angebote, viewerId);
}

async function zuListe(
	angebote: Awaited<ReturnType<typeof ShopOffer.findAll>>,
	viewerId?: string
): Promise<OfferOnList[]> {
	// Am Markt steht jeder mit seinem Haus (5.10): Wer bei wem kauft, ist eine Frage
	// zwischen Familien.
	const namen = await nameService.displayNames(
		angebote.map((a) => a.dataValues.SellerCharacterId).filter((id): id is string => Boolean(id))
	);

	// **Zwei Abfragen statt zwei je Angebot** (Punkt 67). Vorher lief je Zeile ein
	// `findByPk` für den Verkäufer und eines für das Haus — bei dreißig Angeboten sechzig
	// Abfragen, und `cheapestOffer` ruft diese Liste für jede Ware auf, nach der ein NPC
	// fragt. Gemessen waren das allein hier über dreißig `buildings`-Abfragen je Tick.
	const haeuser = await Building.findAll({
		where: { id: { [Op.in]: angebote.map((a) => a.dataValues.BuildingId) } }
	});
	const hausJeId = new Map(haeuser.map((haus) => [haus.dataValues.id, haus]));

	const liste: OfferOnList[] = [];
	for (const angebot of angebote) {
		const vorlage = getItemTemplate(angebot.dataValues.itemId);
		const gebaeude = hausJeId.get(angebot.dataValues.BuildingId);
		if (!vorlage || !gebaeude) continue;

		liste.push({
			id: angebot.dataValues.id,
			itemId: vorlage.itemId,
			itemName: vorlage.name,
			quantity: angebot.dataValues.quantity,
			pricePerUnit: angebot.dataValues.pricePerUnit,
			sellerId: angebot.dataValues.SellerCharacterId,
			// `displayNames` hat die Namen oben in einem Zug geholt; die einzelne
			// Charakterzeile war nur der Umweg dorthin.
			sellerName: angebot.dataValues.SellerCharacterId
				? (namen.get(angebot.dataValues.SellerCharacterId) ?? 'jemand')
				: 'jemand',
			buildingId: gebaeude.dataValues.id,
			buildingName: gebaeude.dataValues.name,
			mine: angebot.dataValues.SellerCharacterId === viewerId
		});
	}
	return liste;
}

/**
 * Das billigste Angebot für eine Ware in dieser Stadt.
 *
 * Genau die Regel, nach der NPCs einkaufen: das billigste erreichbare Angebot, das ihr
 * Budget hergibt. Kein Verhandeln, kein Suchen — ein Blick über die Preisschilder.
 */
export async function cheapestOffer(
	regionId: string,
	itemId: string,
	exceptSellerId?: string
): Promise<OfferOnList | undefined> {
	// **Nur die gefragte Ware** (Punkt 67). Vorher baute diese Funktion die vollständige
	// Angebotsliste der Stadt auf — mit Namen, Häusern und allem — und warf davon alles
	// weg außer einer Zeile. Ein NPC fragt in jeder Lageaufnahme nach Brot, Gewand, Trank
	// und je nach Lage nach Material und Zutat: fünfmal die ganze Stadt für fünf Zeilen.
	const gebaeude = await Building.findAll({
		include: [{ model: Plot, as: 'plot', where: { RegionId: regionId }, required: true }],
		attributes: ['id']
	});
	const ids: string[] = gebaeude.map((haus) => haus.dataValues.id);
	if (ids.length === 0) return undefined;

	const angebote = await ShopOffer.findAll({
		where: { BuildingId: { [Op.in]: ids }, itemId },
		order: [['pricePerUnit', 'ASC']]
	});
	const passend = angebote.filter(
		(angebot) => angebot.dataValues.SellerCharacterId !== exceptSellerId
	);
	if (passend.length === 0) return undefined;

	// Aufbereitet wird genau eines — die Liste bleibt einzeilig.
	// Ohne Betrachter: Wer nach dem billigsten Angebot fragt, ist nicht sein Verkäufer —
	// die eigenen sind eine Zeile darüber schon ausgeschlossen.
	return (await zuListe([passend[0]]))[0];
}

/**
 * `cheapestOffer` für alle Waren auf einmal — das billigste fremde Angebot je Ware.
 *
 * **Für eine Lageaufnahme** (Punkt 67): Ein NPC fragt darin nach Brot, Gewand, Trank und je
 * nach Lage nach drei Baustoffen und einer Zutat. Einzeln waren das je Frage die Häuser der
 * Stadt, die Angebote und deren Aufbereitung — gemessen rund hundert Abfragen je Tick für
 * neun Einwohner. Hier sind es fünf je Aufnahme, gleich wie oft gefragt wird.
 *
 * Gewählt wird nach derselben Regel wie dort: aufsteigend nach Preis, das erste, das nicht
 * vom Fragenden selbst stammt.
 */
export async function cheapestOffers(
	regionId: string,
	exceptSellerId?: string
): Promise<Map<string, OfferOnList>> {
	const gebaeude = await Building.findAll({
		include: [{ model: Plot, as: 'plot', where: { RegionId: regionId }, required: true }],
		attributes: ['id']
	});
	const ids: string[] = gebaeude.map((haus) => haus.dataValues.id);
	if (ids.length === 0) return new Map();

	const angebote = await ShopOffer.findAll({
		where: { BuildingId: { [Op.in]: ids } },
		order: [['pricePerUnit', 'ASC']]
	});
	const erstes = new Map<string, (typeof angebote)[number]>();
	for (const angebot of angebote) {
		if (angebot.dataValues.SellerCharacterId === exceptSellerId) continue;
		if (!erstes.has(angebot.dataValues.itemId)) erstes.set(angebot.dataValues.itemId, angebot);
	}
	return new Map((await zuListe([...erstes.values()])).map((zeile) => [zeile.itemId, zeile]));
}
