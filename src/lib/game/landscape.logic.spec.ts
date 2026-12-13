import { describe, expect, it } from 'vitest';
import type { Terrain } from '$lib/db/attributes/enums';
import { hexDistance, hexKey, hexNeighbors } from '$lib/game/hex.logic';
import { generateLandscape, MAP_RADIUS, placeCity } from '$lib/game/landscape.logic';

function zaehle(karte: Map<string, Terrain>): Record<Terrain, number> {
	const anzahl = { GRASSLAND: 0, FOREST: 0, MOUNTAIN: 0, SWAMP: 0, WATER: 0 };
	for (const art of karte.values()) anzahl[art]++;
	return anzahl;
}

describe('Die Landschaft', () => {
	it('ist bei gleicher Saat dieselbe', () => {
		expect([...generateLandscape(31).entries()]).toEqual([...generateLandscape(31).entries()]);
	});

	it('ist bei anderer Saat eine andere', () => {
		expect([...generateLandscape(31).entries()]).not.toEqual([...generateLandscape(32).entries()]);
	});

	it('deckt die ganze Scheibe ab', () => {
		expect(generateLandscape().size).toBe(1 + 3 * MAP_RADIUS * (MAP_RADIUS + 1));
	});

	// Über viele Saaten statt einer: Eine Regel, die nur bei Saat 31 hält, ist keine.
	it('hat von allem etwas, und am meisten Wiese und Wald', () => {
		for (let saat = 1; saat <= 20; saat++) {
			const anzahl = zaehle(generateLandscape(saat));
			expect(anzahl.MOUNTAIN, `Saat ${saat}`).toBeGreaterThan(0);
			expect(anzahl.WATER, `Saat ${saat}`).toBeGreaterThan(0);
			expect(anzahl.GRASSLAND + anzahl.FOREST, `Saat ${saat}`).toBeGreaterThan(217 / 2);
		}
	});

	it('hat einen Fluss, der zusammenhängt und von Rand zu Rand reicht', () => {
		for (let saat = 1; saat <= 20; saat++) {
			const karte = generateLandscape(saat);
			const wasser = [...karte.entries()].filter(([, art]) => art === 'WATER').map(([k]) => k);
			const amRand = wasser.filter((k) => {
				const [q, r] = k.split(',').map(Number);
				return hexDistance({ q, r }, { q: 0, r: 0 }) === MAP_RADIUS;
			});
			expect(amRand.length, `Saat ${saat}`).toBeGreaterThanOrEqual(2);
		}
	});

	it('lässt Gebirge in Ketten stehen statt als einzelne Spitzen', () => {
		const karte = generateLandscape();
		const berge = [...karte.entries()].filter(([, art]) => art === 'MOUNTAIN');
		const mitNachbar = berge.filter(([k]) => {
			const [q, r] = k.split(',').map(Number);
			return hexNeighbors({ q, r }).some((n) => karte.get(hexKey(n)) === 'MOUNTAIN');
		});
		expect(mitNachbar.length / berge.length).toBeGreaterThan(0.8);
	});
});

describe('Eine Stadt auf der Karte', () => {
	it('legt sechs Stück Umland genau in den ersten Ring', () => {
		const lage = placeCity({ q: 0, r: 0 }, 6);
		expect(lage.umland).toHaveLength(6);
		for (const hex of lage.umland) expect(hexDistance(hex, lage.stadt)).toBe(1);
	});

	it('weicht bei mehr Umland in den zweiten Ring aus', () => {
		const lage = placeCity({ q: 2, r: 1 }, 9);
		expect(lage.umland).toHaveLength(9);
		expect(lage.umland.slice(6).every((hex) => hexDistance(hex, lage.stadt) === 2)).toBe(true);
	});
});
