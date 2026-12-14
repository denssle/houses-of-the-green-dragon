import { Op, type Transaction } from 'sequelize';
import { Plot } from '$lib/db/model/plot';
import { Tile } from '$lib/db/model/tile';
import type { ResourceType } from '$lib/db/attributes/enums';
import { tileId } from '$lib/db/attributes/tile.attributes';
import { hexNeighbors } from '$lib/game/hex.logic';
import {
	BUILDABLE_TERRAINS,
	chooseBuildSite,
	landYieldFactor,
	type BuildSite
} from '$lib/game/carryingCapacity.logic';
import { harvestRecipe } from '$lib/server/service/productionService';
import * as regionService from '$lib/server/service/regionService';
import * as tradeService from '$lib/server/service/tradeService';

/**
 * **Die Kacheln im Spiel** (0.13.0, Punkt 31): wie voll eine ist, was sie noch hergibt und
 * wohin eine Stadt als Nächstes baut. Die Regeln selbst stehen in `carryingCapacity.logic.ts`;
 * hier wird nur zusammengetragen, worauf sie angewendet werden.
 */

function mit(t?: Transaction): { transaction?: Transaction } {
	return t ? { transaction: t } : {};
}

/** Wie viele Bauplätze auf einer Kachel liegen. */
export async function buildingLoad(tile: string, t?: Transaction): Promise<number> {
	return Plot.count({ where: { TileId: tile, type: 'BUILDING_LAND' }, ...mit(t) });
}

/**
 * Was ein Acker, ein Wald oder eine Grube noch hergibt — der Faktor seiner Kachel.
 * Ohne Kachel (Welt ohne Karte) trägt er voll.
 */
export async function yieldFactorOf(plotId: string, t?: Transaction): Promise<number> {
	const flaeche = await Plot.findByPk(plotId, { attributes: ['TileId'], ...mit(t) });
	const kachel: string | null = flaeche?.dataValues.TileId ?? null;
	if (!kachel) return 1;
	return landYieldFactor(await buildingLoad(kachel, t));
}

/**
 * **Wohin der nächste Bauplatz einer Stadt kommt.** `undefined` heißt: Die Welt hat keine
 * Karte, dann gilt keine Grenze. `null` heißt: Alles in Reichweite ist voll.
 *
 * In Frage kommen die Kacheln, auf denen die Stadt schon Bauland hat (oder die ihr gehören),
 * und alle Nachbarn davon: freie, bebaubare Kacheln und das eigene Umland. Fremdes Umland und
 * fremde Städte nie — wer dort bauen will, muss erst gründen.
 */
export async function pickBuildTile(
	cityId: string,
	t?: Transaction
): Promise<string | null | undefined> {
	const eigene = await Tile.findAll({ where: { RegionId: cityId }, ...mit(t) });
	if (eigene.length === 0) return undefined;

	const bauland = await Plot.findAll({
		where: { RegionId: cityId, type: 'BUILDING_LAND', TileId: { [Op.ne]: null } },
		attributes: ['TileId'],
		...mit(t)
	});
	const last = new Map<string, number>();
	for (const p of bauland) {
		const k: string = p.dataValues.TileId!;
		last.set(k, (last.get(k) ?? 0) + 1);
	}

	const stadtKacheln = new Set<string>([...eigene.map((k) => k.dataValues.id), ...last.keys()]);
	const kandidaten = new Map<string, BuildSite>();
	for (const id of stadtKacheln) {
		kandidaten.set(id, { tileId: id, load: last.get(id) ?? 0, kind: 'CITY' });
	}
	// Hat die Stadt selbst noch Platz, ist die Frage beantwortet — ohne Blick auf Nachbarn
	// und Marktpreise. Das ist der Normalfall, und er soll nichts kosten.
	const imKern: BuildSite | null = chooseBuildSite([...kandidaten.values()]);
	if (imKern) return imKern.tileId;

	const alle = await Tile.findAll({ ...mit(t) });
	const nachId = new Map(alle.map((k) => [k.dataValues.id, k.dataValues]));
	const umland = new Set<string>(await regionService.umlandOf(cityId));
	const preise = await tradeService.cheapestOffers(cityId);
	for (const id of stadtKacheln) {
		const kachel = nachId.get(id);
		if (!kachel) continue;
		for (const n of hexNeighbors(kachel)) {
			const nId: string = tileId(n.q, n.r);
			const nachbar = nachId.get(nId);
			if (!nachbar || kandidaten.has(nId)) continue;
			if (nachbar.RegionId === null) {
				if (!BUILDABLE_TERRAINS.includes(nachbar.terrain)) continue;
				kandidaten.set(nId, { tileId: nId, load: 0, kind: 'FREE' });
			} else if (umland.has(nachbar.RegionId)) {
				const resource: ResourceType | null = await ressourceVon(nachbar.RegionId, t);
				const ware: string | undefined = harvestRecipe(resource)?.outputItemId;
				kandidaten.set(nId, {
					tileId: nId,
					load: last.get(nId) ?? 0,
					kind: 'UMLAND',
					resource,
					price: ware ? (preise.get(ware)?.pricePerUnit ?? null) : null
				});
			}
		}
	}

	const wahl: BuildSite | null = chooseBuildSite([...kandidaten.values()]);
	if (!wahl) return null;
	// Eine freie Kachel wird mit dem ersten Bauplatz Stadt — sonst könnte eine andere Stadt
	// sie gleichzeitig beanspruchen, und die Karte zeigte Land, das niemandem gehört.
	if (wahl.kind === 'FREE') {
		await Tile.update({ RegionId: cityId }, { where: { id: wahl.tileId }, ...mit(t) });
	}
	return wahl.tileId;
}

/** Was ein Umland hergibt — die Ware seiner Flächen. */
async function ressourceVon(regionId: string, t?: Transaction): Promise<ResourceType | null> {
	const flaeche = await Plot.findOne({
		where: { RegionId: regionId, type: 'RESOURCE' },
		attributes: ['resourceType'],
		...mit(t)
	});
	return flaeche?.dataValues.resourceType ?? null;
}

/** Für die Karte: wie viele Bauplätze je Kachel liegen. */
export async function loadsByTile(): Promise<Map<string, number>> {
	const bauland = await Plot.findAll({
		where: { type: 'BUILDING_LAND', TileId: { [Op.ne]: null } },
		attributes: ['TileId']
	});
	const last = new Map<string, number>();
	for (const p of bauland) {
		const k: string = p.dataValues.TileId!;
		last.set(k, (last.get(k) ?? 0) + 1);
	}
	return last;
}
