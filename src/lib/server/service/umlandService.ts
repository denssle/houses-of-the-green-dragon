import { randomUUID } from 'node:crypto';
import { Op, type Transaction } from 'sequelize';
import { sequelize } from '$lib/db/sequelize';
import type { ResourceType } from '$lib/db/attributes/enums';
import { tileId } from '$lib/db/attributes/tile.attributes';
import { Lease } from '$lib/db/model/lease';
import { Plot } from '$lib/db/model/plot';
import { Region } from '$lib/db/model/region';
import { RegionLink } from '$lib/db/model/regionLink';
import { Tile } from '$lib/db/model/tile';
import type { ActionFailureReason } from '$lib/game/actionFailure';
import { hexDistance, hexNeighbors } from '$lib/game/hex.logic';
import {
	availableResources,
	chooseUmlandSite,
	type ResourceSupply,
	scarceResource,
	UMLAND_OF_RESOURCE,
	umlandName,
	type UmlandSite,
	USABLE_YIELD
} from '$lib/game/umland.logic';
import * as auctionService from '$lib/server/service/auctionService';
import * as chronicleService from '$lib/server/service/chronicleService';
import * as electionService from '$lib/server/service/electionService';
import { harvestRecipe } from '$lib/server/service/productionService';
import * as regionService from '$lib/server/service/regionService';
import * as tileService from '$lib/server/service/tileService';
import * as tradeService from '$lib/server/service/tradeService';
import * as worldService from '$lib/server/service/worldService';

/**
 * **Neues Umland** (0.14.0, Punkt 31): Aus einer freien Kachel neben der Stadt wird ein
 * Acker, ein Wald oder eine Grube. Die Regeln stehen in `umland.logic.ts`.
 *
 * Es ist dieselbe Art Arbeit wie beim Bauland (`auctionService.surveyForHire`): zwanzig
 * Schichten je Fläche, zum Tagelohn aus der Stadtkasse. Nur wird am Ende nicht versteigert —
 * Abbauflächen gehören der Stadt und werden verpachtet.
 */

/**
 * Die freien Kacheln neben der Stadt — neben **jeder** Kachel, auf der sie Bauland hat.
 *
 * Solange Grünau nur seinen Kern bebaut, ist der Ring darum vergeben und die Liste leer;
 * erst wenn die Stadt auf eine zweite Kachel greift, kommen deren Nachbarn in Reichweite.
 */
export async function freeSites(cityId: string, t?: Transaction): Promise<UmlandSite[]> {
	const mit = t ? { transaction: t } : {};
	const eigene = await Tile.findAll({
		where: { RegionId: cityId },
		order: [['id', 'ASC']],
		...mit
	});
	if (eigene.length === 0) return [];

	const bauland = await Plot.findAll({
		where: { RegionId: cityId, type: 'BUILDING_LAND', TileId: { [Op.ne]: null } },
		attributes: ['TileId'],
		group: ['TileId'],
		...mit
	});
	const stadt = await Tile.findAll({
		where: {
			id: {
				[Op.in]: [
					...new Set([
						...eigene.map((k) => k.dataValues.id),
						...bauland.map((p) => p.dataValues.TileId!)
					])
				]
			}
		},
		...mit
	});
	// Die Mitte ist die Kachel mit dem Rathaus: die der Gründung, nicht die zuletzt bebaute.
	const aeltester = await Plot.findOne({
		where: { RegionId: cityId, type: 'BUILDING_LAND', TileId: { [Op.ne]: null } },
		order: [
			['createdAt', 'ASC'],
			['id', 'ASC']
		],
		attributes: ['TileId'],
		...mit
	});
	const mitte = stadt.find((k) => k.dataValues.id === aeltester?.dataValues.TileId) ?? eigene[0];

	const nachbarn = new Set<string>(
		stadt.flatMap((k) => hexNeighbors(k.dataValues).map((n) => tileId(n.q, n.r)))
	);
	const frei = await Tile.findAll({
		where: { id: { [Op.in]: [...nachbarn] }, RegionId: null },
		...mit
	});
	return frei.map((k) => ({
		tileId: k.dataValues.id,
		terrain: k.dataValues.terrain,
		distance: hexDistance(mitte.dataValues, k.dataValues)
	}));
}

/** Was sich gerade anlegen ließe — für die Auswahl im Rathaus. */
export async function options(cityId: string): Promise<ResourceType[]> {
	return availableResources(await freeSites(cityId));
}

/** Was der Stadt fehlt und sich ringsum anlegen ließe — die Frage des NPC im Amt. */
export async function missingResource(cityId: string): Promise<ResourceType | null> {
	const plaetze: UmlandSite[] = await freeSites(cityId);
	// Der Normalfall, solange die Stadt in ihrem Kern Platz hat: nichts zu prüfen.
	if (plaetze.length === 0) return null;

	const flaechen = await Plot.findAll({
		where: {
			type: 'RESOURCE',
			RegionId: { [Op.in]: await regionService.umlandOf(cityId) },
			developmentShifts: null
		}
	});
	const verpachtet = new Set<string>(
		(
			await Lease.findAll({
				where: { PlotId: { [Op.in]: flaechen.map((f) => f.dataValues.id) } }
			})
		).map((pacht) => pacht.dataValues.PlotId)
	);
	const angebote = await tradeService.cheapestOffers(cityId);

	const lage: Partial<Record<ResourceType, ResourceSupply>> = {};
	for (const ware of availableResources(plaetze)) {
		let frei = false;
		for (const flaeche of flaechen) {
			if (flaeche.dataValues.resourceType !== ware || verpachtet.has(flaeche.dataValues.id)) {
				continue;
			}
			if ((await tileService.yieldFactorOf(flaeche.dataValues.id)) >= USABLE_YIELD) {
				frei = true;
				break;
			}
		}
		const ertrag: string | undefined = harvestRecipe(ware)?.outputItemId;
		lage[ware] = { freeArea: frei, onMarket: ertrag !== undefined && angebote.has(ertrag) };
	}
	return scarceResource(plaetze, lage);
}

export type DevelopUmlandResult =
	| { ok: true; name: string; plots: number }
	| { ok: false; reason: ActionFailureReason };

/** Eine freie Nachbarkachel zu Umland machen — eine Amtshandlung, für Spieler wie NPC. */
export async function developUmland(
	characterId: string,
	cityId: string,
	resource: ResourceType
): Promise<DevelopUmlandResult> {
	const tick: number = await worldService.currentTick();
	const inhaber = await electionService.getHolder(cityId);
	if (inhaber?.characterId !== characterId) return { ok: false, reason: 'NOT_IN_OFFICE' };

	return sequelize.transaction(async (t: Transaction) => {
		const stadt = await Region.findByPk(cityId, { transaction: t, lock: t.LOCK.UPDATE });
		if (!stadt) return { ok: false, reason: 'NOT_IN_OFFICE' } as const;
		// Eine Baustelle nach der anderen, Bauland und Umland zusammen: Es sind dieselben
		// Leute, die vermessen, und dieselbe Kasse, die zahlt.
		if (await auctionService.developmentRunning(cityId, t)) {
			return { ok: false, reason: 'NOTHING_TO_DO' } as const;
		}

		const platz: UmlandSite | null = chooseUmlandSite(await freeSites(cityId, t), resource);
		if (!platz) return { ok: false, reason: 'NOTHING_TO_DO' } as const;

		const vorlage = UMLAND_OF_RESOURCE[resource];
		const vergeben = new Set<string>(
			(await Region.findAll({ attributes: ['name'], transaction: t })).map((r) => r.dataValues.name)
		);
		const name: string = umlandName(resource, vergeben);
		const ortId: string = randomUUID();
		await Region.create({ id: ortId, name, type: vorlage.type }, { transaction: t });

		// Mit der Bedingung in der Abfrage: Greift eine andere Stadt im selben Augenblick nach
		// der Kachel, bekommt sie nur eine von beiden.
		const [belegt] = await Tile.update(
			{ RegionId: ortId },
			{ where: { id: platz.tileId, RegionId: null }, transaction: t }
		);
		if (belegt !== 1) throw new Error(`Die Kachel ${platz.tileId} ist schon besetzt`);

		for (const [von, nach] of [
			[cityId, ortId],
			[ortId, cityId]
		]) {
			await RegionLink.create(
				{ fromRegionId: von, toRegionId: nach, distanceInTicks: platz.distance },
				{ transaction: t }
			);
		}
		for (let nummer = 1; nummer <= vorlage.plots; nummer++) {
			await Plot.create(
				{
					id: randomUUID(),
					address: `${name} ${nummer}`,
					type: 'RESOURCE',
					resourceType: resource,
					RegionId: ortId,
					TileId: platz.tileId,
					ownerType: 'CITY',
					developmentShifts: 0
				},
				{ transaction: t }
			);
		}
		await chronicleService.record(
			'UMLAND_DEVELOPED',
			cityId,
			tick,
			{ subjectId: characterId, value: vorlage.plots, detail: name },
			t
		);
		return { ok: true, name, plots: vorlage.plots } as const;
	});
}
