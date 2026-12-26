import { Auction } from '$lib/db/model/auction';
import type { ActionFailureReason } from '$lib/game/actionFailure';
import { Op, type Transaction } from 'sequelize';
import { sequelize } from '$lib/db/sequelize';
import * as treasuryService from '$lib/server/service/treasuryService';
import { Building as BuildingModel } from '$lib/db/model/building';
import { Character as CharacterModel } from '$lib/db/model/character';
import { Plot as PlotModel } from '$lib/db/model/plot';
import type { Plot } from '$lib/model/plot';
import { convertToPlot } from '$lib/db/attributes/plot.attributes';
import { buyPlot as buyPlotLogic } from '$lib/game/buildingAction.logic';
import { isUnderDevelopment } from '$lib/game/auction.logic';
import { purchase } from '$lib/game/building.logic';
import { PLOT_PRICE } from '$lib/game/economy';
import * as characterService from '$lib/server/service/characterService';
import * as chronicleService from '$lib/server/service/chronicleService';
import * as worldService from '$lib/server/service/worldService';

/** Was von einem Grundstück auf einer Liste steht. */
export interface PlotOnList extends Plot {
	/** Ob dort schon etwas steht — ein bebautes Grundstück nimmt kein zweites Haus auf. */
	hasBuilding: boolean;
	/**
	 * Das Haus darauf, wenn eines steht — Kennung und Name (Punkt 80).
	 *
	 * **Ohne das war die Liste eine Sackgasse.** Sie sagte „bebaut (verkauft wird über das
	 * Gebäude)", nannte also das Ziel, ohne hinzuführen: Wer sein Haus verkaufen wollte,
	 * musste über die Stadtübersicht gehen und es dort zwischen allen anderen suchen.
	 * Dabei ist es dieselbe Abfrage — sie warf den Namen nur weg.
	 */
	building: { id: string; name: string } | null;
}

async function withBuildings(plots: Plot[]): Promise<PlotOnList[]> {
	if (plots.length === 0) return [];
	const bebaut = await BuildingModel.findAll({
		where: { PlotId: { [Op.in]: plots.map((plot) => plot.id) } },
		attributes: ['id', 'name', 'PlotId']
	});
	const belegt = new Map<string, { id: string; name: string }>();
	for (const eintrag of bebaut) {
		// Ein Bauwerk ohne Grundstück gibt es (eine Stadtmauer umschließt die ganze Region),
		// und auf keiner Fläche steht es damit auch.
		if (!eintrag.dataValues.PlotId) continue;
		belegt.set(eintrag.dataValues.PlotId, {
			id: eintrag.dataValues.id,
			name: eintrag.dataValues.name
		});
	}
	return plots.map((plot) => ({
		...plot,
		hasBuilding: belegt.has(plot.id),
		building: belegt.get(plot.id) ?? null
	}));
}

/**
 * Nie vergebenes Bauland in der Region — das, was sich zum Festpreis kaufen lässt.
 *
 * **Und ohne die, auf denen noch die Vermesser stehen** (5.92, Punkt 102): Eine
 * Erschließung ist eine Baustelle, bis die letzte Schicht getan ist. Stünde sie hier mit,
 * ließe sich für vierzig Münzen ein Weg kaufen, den die Stadt gerade erst anlegen lässt —
 * und die Arbeit, die sie bezahlt hat, hätte jemand anders geerbt.
 *
 * **Ohne die Grundstücke, auf die gerade geboten wird.** Neu erschlossenes Land gehört
 * zunächst niemandem und stünde deshalb hier mit; wer wollte, könnte es für den alten
 * Festpreis mitnehmen, statt zu bieten — und die Versteigerung wäre eine Zierde. Beim
 * Durchspielen stand genau das auf der Seite: dasselbe Grundstück zweimal, einmal für 40
 * Münzen, einmal unter dem Hammer.
 */
export async function getFreeBuildingLand(regionId: string): Promise<PlotOnList[]> {
	const gefunden = await PlotModel.findAll({
		where: await freiesBaulandIn(regionId),
		order: [['address', 'ASC']]
	});
	return withBuildings(gefunden.map((eintrag) => convertToPlot(eintrag.dataValues)));
}

/**
 * Ob es freies Bauland gibt — dieselbe Frage wie `getFreeBuildingLand`, ohne die Liste.
 *
 * Die Lageaufnahme eines NPC will nur das wissen (Punkt 67); die Liste samt Bebauung zu
 * holen, um sie dann zu zählen, kostete je Einwohner und Tick eine Abfrage mehr.
 */
export async function hasFreeBuildingLand(regionId: string): Promise<boolean> {
	return (await PlotModel.count({ where: await freiesBaulandIn(regionId) })) > 0;
}

async function freiesBaulandIn(regionId: string) {
	const versteigert = await Auction.findAll({
		where: { RegionId: regionId, closed: false },
		attributes: ['PlotId']
	});
	const unterDemHammer: string[] = versteigert.map((zeile) => zeile.dataValues.PlotId);
	return {
		RegionId: regionId,
		type: 'BUILDING_LAND' as const,
		ownerType: 'NONE' as const,
		developmentShifts: null,
		...(unterDemHammer.length > 0 ? { id: { [Op.notIn]: unterDemHammer } } : {})
	};
}

/** Was einem Charakter gehört. */
export async function getPlotsOfCharacter(characterId: string): Promise<PlotOnList[]> {
	const gefunden = await PlotModel.findAll({
		where: { OwnerCharacterId: characterId, ownerType: 'CHARACTER' },
		order: [['address', 'ASC']]
	});
	return withBuildings(gefunden.map((eintrag) => convertToPlot(eintrag.dataValues)));
}

export async function getPlot(plotId: string): Promise<Plot | undefined> {
	const gefunden = await PlotModel.findByPk(plotId);
	return gefunden ? convertToPlot(gefunden.dataValues) : undefined;
}

export type BuyResult = { ok: true; plot: Plot } | { ok: false; reason: ActionFailureReason };

/**
 * Kauft nie vergebenes Stadtland.
 *
 * Alles in **einer** Transaktion mit Sperre auf die Charakterzeile: Zwei gleichzeitige
 * Käufe dürfen dieselbe Münze nicht zweimal ausgeben. Die Sperre auf das Grundstück
 * verhindert das Gegenstück — dass zwei Käufer dasselbe Grundstück bekommen. Unter
 * SQLite laufen Schreibvorgänge ohnehin nacheinander, die Sperren wirken in Produktion.
 */
export async function buyPlot(plotId: string, characterId: string): Promise<BuyResult> {
	const tick = await worldService.currentTick();

	return sequelize.transaction(async (t: Transaction) => {
		const käufer = await characterService.loadForAction(characterId, tick, t);
		if (!käufer) return { ok: false, reason: 'PLOT_NOT_OWNED' } as const;

		const grundstück = await PlotModel.findByPk(plotId, { transaction: t, lock: t.LOCK.UPDATE });
		if (!grundstück) return { ok: false, reason: 'PLOT_NOT_OWNED' } as const;

		// Nicht nur aus der Liste nehmen, sondern den Weg selbst versperren: Die Liste ist
		// die Anzeige, und wer die Kennung kennt, käme sonst über das Formular doch zum
		// Festpreis an ein Grundstück, um das gerade geboten wird.
		const laeuft: number = await Auction.count({
			where: { PlotId: plotId, closed: false },
			transaction: t
		});
		if (laeuft > 0) return { ok: false, reason: 'NOT_FOR_SALE' } as const;

		// Dasselbe für die Baustelle (5.92): Was noch erschlossen wird, ist kein
		// Grundstück, das man kaufen könnte — und aus der Liste zu nehmen genügt nicht,
		// solange das Formular die Kennung annimmt.
		if (isUnderDevelopment(grundstück.dataValues)) {
			return { ok: false, reason: 'NOT_FOR_SALE' } as const;
		}

		const ergebnis = buyPlotLogic(
			{ money: käufer.dataValues.money, regionId: characterService.whereabouts(käufer.dataValues) },
			{
				ownerCharacterId: grundstück.dataValues.OwnerCharacterId,
				ownerType: grundstück.dataValues.ownerType,
				regionId: grundstück.dataValues.RegionId
			},
			PLOT_PRICE
		);
		if (!ergebnis.ok) return ergebnis;

		await käufer.update({ money: ergebnis.money }, { transaction: t });
		await grundstück.update(
			{ ownerType: 'CHARACTER', OwnerCharacterId: characterId },
			{ transaction: t }
		);
		// Der Boden gehörte der Stadt, also bekommt sie das Geld. Ab 4.7 ist diese Kasse
		// der Hebel, an dem die Politik hängt.
		await treasuryService.einnehmen(grundstück.dataValues.RegionId, ergebnis.spent, 'PLOT_SALE', t);

		// Ein Grundstück ist der Anfang von allem, was ein Haus je baut — das gehört in den
		// Lebenslauf. Beim Zuschlag einer Versteigerung stand es längst (`AUCTION_WON`), beim
		// Kauf zum Festpreis bis 5.3 nicht.
		await chronicleService.record(
			'PLOT_BOUGHT',
			grundstück.dataValues.RegionId,
			tick,
			{
				subjectId: characterId,
				value: ergebnis.spent,
				detail: grundstück.dataValues.address
			},
			t
		);

		return { ok: true, plot: convertToPlot(grundstück.dataValues) } as const;
	});
}

// --- Handel unter Charakteren ---------------------------------------------------------

export type PlotTradeResult = { ok: true } | { ok: false; reason: ActionFailureReason };

/**
 * Leeren Grund aufgeben (0.8.0, Punkt 117).
 *
 * **Bis hierher gab es keinen Weg zurück:** Wer zu viel Land hatte, zahlte dafür Jahr für
 * Jahr, auch wenn er es nie bebaute. Das Grundstück fällt nun an die Stadt, ohne Entschädigung,
 * und geht denselben Weg wie ein Nachlass: `escheatedTick` bringt es unter den Hammer.
 * Historisch nicht fern, viele Stadtrechte kannten den Heimfall bei Brachliegen.
 *
 * Bebautes bleibt: Ein Haus steht nicht auf herrenlosem Boden.
 */
export async function giveUpPlot(characterId: string, plotId: string): Promise<PlotTradeResult> {
	const tick: number = await worldService.currentTick();

	return sequelize.transaction(async (t: Transaction) => {
		const grundstück = await PlotModel.findByPk(plotId, { transaction: t, lock: t.LOCK.UPDATE });
		if (!grundstück || grundstück.dataValues.OwnerCharacterId !== characterId) {
			return { ok: false, reason: 'PLOT_NOT_OWNED' } as const;
		}
		if ((await BuildingModel.count({ where: { PlotId: plotId }, transaction: t })) > 0) {
			return { ok: false, reason: 'PLOT_ALREADY_BUILT' } as const;
		}

		await grundstück.update(
			{ ownerType: 'CITY', OwnerCharacterId: null, forSalePrice: null, escheatedTick: tick },
			{ transaction: t }
		);
		await chronicleService.record(
			'PLOT_GIVEN_UP',
			grundstück.dataValues.RegionId,
			tick,
			{ subjectId: characterId, detail: grundstück.dataValues.address },
			t
		);
		return { ok: true } as const;
	});
}

/**
 * Ein Preisschild an ein eigenes Grundstück hängen — oder es mit `null` abnehmen.
 *
 * Verkaufen heißt, einen Preis zu setzen: kein Auktionswesen, passend zum
 * Festpreisprinzip und zum asynchronen Spiel. Ein bebautes Grundstück wird über das
 * Gebäude verkauft, nicht hier — sonst stünde jemandes Haus auf fremdem Boden.
 */
export async function setPlotPrice(
	characterId: string,
	plotId: string,
	price: number | null
): Promise<PlotTradeResult> {
	const grundstück = await PlotModel.findByPk(plotId);
	if (!grundstück || grundstück.dataValues.OwnerCharacterId !== characterId) {
		return { ok: false, reason: 'PLOT_NOT_OWNED' };
	}
	const bebaut = await BuildingModel.count({ where: { PlotId: plotId } });
	if (bebaut > 0) {
		return { ok: false, reason: 'PLOT_ALREADY_BUILT' };
	}

	await grundstück.update({ forSalePrice: price });
	return { ok: true };
}

/** Ein Grundstück kaufen, das jemand zum Verkauf gestellt hat. */
export async function buyFromOwner(characterId: string, plotId: string): Promise<PlotTradeResult> {
	const tick: number = await worldService.currentTick();

	return sequelize.transaction(async (t: Transaction) => {
		const grundstück = await PlotModel.findByPk(plotId, {
			transaction: t,
			lock: t.LOCK.UPDATE
		});
		if (!grundstück) return { ok: false, reason: 'NOT_FOR_SALE' } as const;

		const käufer = await characterService.loadForAction(characterId, tick, t);
		if (!käufer) return { ok: false, reason: 'NO_SUCH_PERSON' } as const;

		const ergebnis = purchase(
			{ id: characterId, money: käufer.dataValues.money },
			{
				ownerId: grundstück.dataValues.OwnerCharacterId,
				forSalePrice: grundstück.dataValues.forSalePrice
			}
		);
		if (!ergebnis.ok) return ergebnis;

		const verkäuferId: string | null = grundstück.dataValues.OwnerCharacterId;
		await käufer.update({ money: ergebnis.buyerMoney }, { transaction: t });
		if (verkäuferId) {
			await CharacterModel.increment('money', {
				by: ergebnis.price,
				where: { id: verkäuferId },
				transaction: t
			});
		}
		await grundstück.update(
			{ OwnerCharacterId: characterId, ownerType: 'CHARACTER', forSalePrice: null },
			{ transaction: t }
		);

		// Derselbe Eintrag wie beim Kauf von der Stadt: Für den Käufer ist es dasselbe
		// Ereignis, gleich wem der Boden vorher gehörte.
		await chronicleService.record(
			'PLOT_BOUGHT',
			grundstück.dataValues.RegionId,
			tick,
			{
				subjectId: characterId,
				objectId: verkäuferId,
				value: ergebnis.price,
				detail: grundstück.dataValues.address
			},
			t
		);

		return { ok: true } as const;
	});
}

/** Was in dieser Stadt an Boden zum Verkauf steht. */
export async function getPlotsForSale(regionId: string): Promise<PlotOnList[]> {
	const alle = await PlotModel.findAll({
		where: {
			RegionId: regionId,
			ownerType: 'CHARACTER',
			forSalePrice: { [Op.ne]: null }
		}
	});
	return withBuildings(alle.map((eintrag) => convertToPlot(eintrag.dataValues)));
}
