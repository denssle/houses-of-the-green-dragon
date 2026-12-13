import type { PageServerLoad } from './$types';
import * as mapService from '$lib/server/service/mapService';

/**
 * Die Karte (0.12.0, Punkt 31). **Steht wie die Chronik auch Gästen offen** — sie zeigt die
 * Welt, nicht den eigenen Stand.
 */
export const load: PageServerLoad = async ({ locals }) => {
	return {
		tiles: await mapService.getMap(),
		homeRegionId: locals.currentCharacter?.regionId ?? null
	};
};
