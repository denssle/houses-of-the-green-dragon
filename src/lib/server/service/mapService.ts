import { Region } from '$lib/db/model/region';
import { Tile } from '$lib/db/model/tile';
import type { RegionType, Terrain } from '$lib/db/attributes/enums';
import * as tileService from '$lib/server/service/tileService';

/** Eine Kachel, wie die Kartenansicht sie braucht. */
export interface MapTile {
	q: number;
	r: number;
	terrain: Terrain;
	region: { id: string; name: string; type: RegionType } | null;
	/** Bauplätze auf der Kachel (0.13.0) — von 100, die sie fasst. */
	buildingPlots: number;
}

/**
 * Die ganze Karte (0.12.0, Punkt 31) — 217 Kacheln und die Orte darauf.
 *
 * Zwei Abfragen statt einer mit `include`: Die Orte sind eine Handvoll, die Kacheln ein paar
 * Hundert, und ein Join wiederholte für jede Kachel dieselben Spalten.
 */
export async function getMap(): Promise<MapTile[]> {
	const [kacheln, orte, last] = await Promise.all([
		Tile.findAll({
			order: [
				['r', 'ASC'],
				['q', 'ASC']
			]
		}),
		Region.findAll({ attributes: ['id', 'name', 'type'] }),
		tileService.loadsByTile()
	]);
	const nachId = new Map(orte.map((ort) => [ort.dataValues.id, ort.dataValues]));
	return kacheln.map((kachel) => {
		const ort = kachel.dataValues.RegionId ? nachId.get(kachel.dataValues.RegionId) : undefined;
		return {
			q: kachel.dataValues.q,
			r: kachel.dataValues.r,
			terrain: kachel.dataValues.terrain,
			region: ort ? { id: ort.id, name: ort.name, type: ort.type } : null,
			buildingPlots: last.get(kachel.dataValues.id) ?? 0
		};
	});
}
