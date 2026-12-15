import type { RegionType, ResourceType, Terrain } from '$lib/db/attributes/enums';

/**
 * **Neues Umland erschließen** (0.14.0, Punkt 31).
 *
 * Wächst eine Stadt über ihren Kern hinaus, baut sie auf Land, das sie ernährt hat. Dominik,
 * 14.12.2026: „Wenn sich Grünau über zwei Kacheln erstreckt, dann kommen ja auch neue Umländer
 * hinzu und die können ja wieder erschlossen werden.“ Hier steht, was aus welcher Kachel
 * werden kann und wann ein Amtsinhaber von sich aus damit anfängt.
 */

/** Was auf welchem Boden entstehen kann. Sumpf und Wasser geben nichts her. */
export const RESOURCES_OF_TERRAIN: Readonly<Record<Terrain, readonly ResourceType[]>> = {
	GRASSLAND: ['GRAIN', 'WOOL', 'HERBS'],
	FOREST: ['WOOD'],
	MOUNTAIN: ['STONE', 'ORE'],
	SWAMP: [],
	WATER: []
};

/**
 * Was aus einer Kachel wird — Ortsart, Zahl der Flächen und mögliche Namen. Die Zahl der
 * Flächen ist dieselbe wie im Umland, mit dem Grünau begann (`seed.ts`).
 */
export const UMLAND_OF_RESOURCE: Readonly<
	Record<
		ResourceType,
		{ type: Exclude<RegionType, 'CITY'>; plots: number; names: readonly string[] }
	>
> = {
	GRAIN: { type: 'FIELD', plots: 3, names: ['Neufeld', 'Langer Acker', 'Haferkamp'] },
	WOOL: { type: 'FIELD', plots: 2, names: ['Lämmeranger', 'Hütewiese', 'Hirtenkoppel'] },
	WOOD: { type: 'FOREST', plots: 2, names: ['Buchenhain', 'Tannicht', 'Birkenschlag'] },
	STONE: { type: 'QUARRY', plots: 1, names: ['Grauer Bruch', 'Schieferwand', 'Kalkgrube'] },
	ORE: { type: 'MINE', plots: 1, names: ['Tiefer Stollen', 'Roter Schacht', 'Silbergrund'] },
	HERBS: { type: 'FIELD', plots: 1, names: ['Salbeihang', 'Kamillenwiese', 'Minzgrund'] }
};

/**
 * In welcher Folge der Amtsinhaber Mangel behebt: erst das Brot, dann das Gewand, dann das
 * Baumaterial — zuletzt, worauf man verzichten kann.
 */
const DRINGLICHKEIT: readonly ResourceType[] = ['GRAIN', 'WOOL', 'WOOD', 'STONE', 'ORE', 'HERBS'];

/**
 * Ab welchem Ertrag eine freie Fläche noch als brauchbar zählt. Ein Acker, der zur Hälfte
 * überbaut ist, behebt keinen Mangel, auch wenn ihn niemand gepachtet hat.
 */
export const USABLE_YIELD = 0.5;

/** Eine freie Kachel neben der Stadt. */
export interface UmlandSite {
	tileId: string;
	terrain: Terrain;
	/** Abstand zur Stadtmitte, in Kacheln. */
	distance: number;
}

/** Wie es um eine Ware steht. */
export interface ResourceSupply {
	/** Gibt es eine unverpachtete Fläche mit brauchbarem Ertrag? */
	freeArea: boolean;
	/** Liegt die Ware in der Stadt zum Verkauf? */
	onMarket: boolean;
}

/** Was sich auf den freien Kacheln ringsum überhaupt anlegen lässt. */
export function availableResources(sites: readonly UmlandSite[]): ResourceType[] {
	return DRINGLICHKEIT.filter((ware) =>
		sites.some((s) => RESOURCES_OF_TERRAIN[s.terrain].includes(ware))
	);
}

/** Die Kachel für eine Ware: die nächste zur Mitte, bei Gleichstand nach Kennung. */
export function chooseUmlandSite(
	sites: readonly UmlandSite[],
	resource: ResourceType
): UmlandSite | null {
	const passend: UmlandSite[] = sites.filter((s) =>
		RESOURCES_OF_TERRAIN[s.terrain].includes(resource)
	);
	passend.sort((a, b) => a.distance - b.distance || a.tileId.localeCompare(b.tileId));
	return passend[0] ?? null;
}

/**
 * **Was der Stadt fehlt** — die dringlichste Ware, für die es keine brauchbare freie Fläche
 * gibt **und** von der nichts zum Verkauf liegt.
 *
 * Beides zusammen ist die Bremse: Sobald eine neue Fläche fertig ist und niemand sie
 * pachtet, gilt der Mangel als behoben, und es entsteht keine zweite daneben. Und wovon
 * Tausende auf dem Markt liegen, davon braucht es keinen weiteren Acker.
 */
export function scarceResource(
	sites: readonly UmlandSite[],
	supply: Readonly<Partial<Record<ResourceType, ResourceSupply>>>
): ResourceType | null {
	return (
		availableResources(sites).find((ware) => !supply[ware]?.freeArea && !supply[ware]?.onMarket) ??
		null
	);
}

/** Der erste Name, den noch kein Ort trägt; sind alle vergeben, zählt er weiter. */
export function umlandName(resource: ResourceType, taken: ReadonlySet<string>): string {
	const namen: readonly string[] = UMLAND_OF_RESOURCE[resource].names;
	const frei: string | undefined = namen.find((name) => !taken.has(name));
	if (frei) return frei;
	let nummer = 2;
	while (taken.has(`${namen[0]} ${nummer}`)) nummer++;
	return `${namen[0]} ${nummer}`;
}
