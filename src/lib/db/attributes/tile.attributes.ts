import type { Terrain } from '$lib/db/attributes/enums';

/**
 * Eine Kachel der Karte (0.12.0, Punkt 31).
 *
 * - `q`/`r` sind axiale Sechseck-Koordinaten (`hex.logic.ts`); je Lage gibt es eine Kachel.
 * - `RegionId` sagt, welcher Ort auf ihr liegt — eine Stadt oder ein Stück Umland. Leer
 *   heißt: unbesiedelt. **Eine Stadt darf mehrere Kacheln haben** (`KONZEPT.md`, Abschnitt 2);
 *   wächst sie, zeigen mehr Kacheln auf dieselbe Region.
 */
/** Der Name des Index über die Lage — Modell und Migration müssen ihn gleich nennen. */
export const TILE_POSITION_INDEX = 'tiles_q_r_unique';

/** Die Kennung einer Kachel ergibt sich aus ihrer Lage — so verbraucht die Karte keine UUIDs. */
export function tileId(q: number, r: number): string {
	return `tile:${q},${r}`;
}

export interface TileAttributes {
	id: string;
	q: number;
	r: number;
	terrain: Terrain;
	RegionId: string | null;
}

export type TileCreationAttributes = TileAttributes;
