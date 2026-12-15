import { describe, expect, it } from 'vitest';
import { TERRAIN_OF_REGION } from '$lib/game/landscape.logic';
import { RESOURCE_TYPES } from '$lib/db/attributes/enums';
import {
	availableResources,
	chooseUmlandSite,
	RESOURCES_OF_TERRAIN,
	scarceResource,
	UMLAND_OF_RESOURCE,
	umlandName,
	type UmlandSite
} from '$lib/game/umland.logic';

const platz = (tileId: string, terrain: UmlandSite['terrain'], distance = 2): UmlandSite => ({
	tileId,
	terrain,
	distance
});

describe('Neues Umland', () => {
	it('legt jede Ware auf den Boden, der zu ihrer Ortsart gehört', () => {
		// Zwei Tabellen, eine Aussage: Ein Feld liegt auf Wiese, ein Steinbruch im Fels.
		for (const ware of RESOURCE_TYPES) {
			const boden = TERRAIN_OF_REGION[UMLAND_OF_RESOURCE[ware].type];
			expect(RESOURCES_OF_TERRAIN[boden]).toContain(ware);
		}
	});

	it('gibt in Sumpf und Wasser nichts her', () => {
		expect(availableResources([platz('a', 'SWAMP'), platz('b', 'WATER')])).toEqual([]);
	});

	it('nimmt die passende Kachel, die der Stadtmitte am nächsten liegt', () => {
		const wahl = chooseUmlandSite(
			[platz('a', 'GRASSLAND', 3), platz('c', 'GRASSLAND'), platz('b', 'GRASSLAND')],
			'GRAIN'
		);
		expect(wahl?.tileId).toBe('b');
		expect(chooseUmlandSite([platz('a', 'GRASSLAND')], 'STONE')).toBeNull();
	});

	it('behebt den dringlichsten Mangel zuerst — Korn vor Wolle', () => {
		expect(scarceResource([platz('a', 'GRASSLAND')], {})).toBe('GRAIN');
		expect(
			scarceResource([platz('a', 'GRASSLAND')], { GRAIN: { freeArea: true, onMarket: false } })
		).toBe('WOOL');
	});

	it('sieht keinen Mangel, solange eine Fläche frei ist oder Ware am Markt liegt', () => {
		expect(
			scarceResource([platz('a', 'FOREST')], { WOOD: { freeArea: true, onMarket: false } })
		).toBeNull();
		expect(
			scarceResource([platz('a', 'FOREST')], { WOOD: { freeArea: false, onMarket: true } })
		).toBeNull();
	});

	it('vergibt jeden Namen nur einmal und zählt danach weiter', () => {
		const namen = UMLAND_OF_RESOURCE.GRAIN.names;
		expect(umlandName('GRAIN', new Set())).toBe(namen[0]);
		expect(umlandName('GRAIN', new Set([namen[0]]))).toBe(namen[1]);
		expect(umlandName('GRAIN', new Set(namen))).toBe(`${namen[0]} 2`);
	});
});
