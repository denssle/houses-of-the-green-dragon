import { describe, expect, it } from 'vitest';
import { hexDistance, hexKey, hexNeighbors, hexRing, hexSpiral } from '$lib/game/hex.logic';

describe('Das Sechseckraster', () => {
	const mitte = { q: 0, r: 0 };

	it('hat sechs Nachbarn, alle einen Schritt entfernt', () => {
		const nachbarn = hexNeighbors(mitte);
		expect(nachbarn).toHaveLength(6);
		expect(new Set(nachbarn.map(hexKey)).size).toBe(6);
		for (const n of nachbarn) expect(hexDistance(mitte, n)).toBe(1);
	});

	it('misst den Abstand symmetrisch und ohne Diagonal-Sonderfall', () => {
		expect(hexDistance({ q: 3, r: -1 }, { q: -2, r: 2 })).toBe(5);
		expect(hexDistance({ q: -2, r: 2 }, { q: 3, r: -1 })).toBe(5);
		expect(hexDistance({ q: 2, r: 2 }, mitte)).toBe(4);
	});

	it('legt Ringe mit 6·r Kacheln, alle im Abstand r', () => {
		for (const radius of [1, 2, 5]) {
			const ring = hexRing(mitte, radius);
			expect(ring).toHaveLength(6 * radius);
			expect(new Set(ring.map(hexKey)).size).toBe(6 * radius);
			for (const hex of ring) expect(hexDistance(mitte, hex)).toBe(radius);
		}
	});

	it('beginnt den Ring im Osten', () => {
		expect(hexRing(mitte, 1)[0]).toEqual({ q: 1, r: 0 });
	});

	it('füllt die Scheibe Ring für Ring: 1 + 3·r·(r+1) Kacheln', () => {
		expect(hexSpiral(mitte, 8)).toHaveLength(217);
		expect(hexSpiral({ q: 5, r: -2 }, 1)[0]).toEqual({ q: 5, r: -2 });
	});
});
