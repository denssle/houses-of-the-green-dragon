import { describe, expect, it } from 'vitest';
import {
	chooseBuildSite,
	landYieldFactor,
	TILE_CAPACITY,
	type BuildSite
} from '$lib/game/carryingCapacity.logic';

describe('Was eine Kachel hergibt', () => {
	it('folgt 1 − (n/100)²: die ersten Häuser kosten wenig, die letzten alles', () => {
		expect(landYieldFactor(0)).toBe(1);
		expect(landYieldFactor(10)).toBeCloseTo(0.99);
		expect(landYieldFactor(25)).toBeCloseTo(0.9375);
		expect(landYieldFactor(50)).toBeCloseTo(0.75);
		expect(landYieldFactor(75)).toBeCloseTo(0.4375);
		expect(landYieldFactor(TILE_CAPACITY)).toBe(0);
	});

	it('bleibt zwischen 0 und 1, auch jenseits der Grenze', () => {
		expect(landYieldFactor(150)).toBe(0);
		expect(landYieldFactor(-3)).toBe(1);
	});
});

describe('Wohin der nächste Bauplatz kommt', () => {
	const stadt = (tileId: string, load: number): BuildSite => ({ tileId, load, kind: 'CITY' });
	const frei = (tileId: string): BuildSite => ({ tileId, load: 0, kind: 'FREE' });
	const umland = (
		tileId: string,
		resource: BuildSite['resource'],
		price: number | null,
		load = 0
	): BuildSite => ({ tileId, load, kind: 'UMLAND', resource, price });

	it('füllt erst die Stadt, die vollste Kachel zuerst', () => {
		expect(chooseBuildSite([stadt('a', 40), stadt('b', 98), umland('c', 'WOOD', 1)])?.tileId).toBe(
			'b'
		);
	});

	it('nimmt dann freies Land, weil es niemanden etwas kostet', () => {
		expect(chooseBuildSite([stadt('a', 100), umland('c', 'WOOD', 1), frei('z')])?.tileId).toBe('z');
	});

	it('opfert unter dem Umland das, dessen Ware am billigsten ist', () => {
		expect(
			chooseBuildSite([
				stadt('a', 100),
				umland('holz', 'WOOD', 4),
				umland('stein', 'STONE', 2),
				umland('erz', 'ORE', null)
			])?.tileId
		).toBe('stein');
	});

	it('hält eine Ware ohne Angebot für knapp und schont sie', () => {
		expect(
			chooseBuildSite([stadt('a', 100), umland('erz', 'ORE', null), umland('holz', 'WOOD', 9)])
				?.tileId
		).toBe('holz');
	});

	it('baut auf Wolle erst, wenn sonst nichts geht, und auf Korn zuletzt', () => {
		const korn = umland('korn', 'GRAIN', 1);
		const wolle = umland('wolle', 'WOOL', 1);
		expect(
			chooseBuildSite([stadt('a', 100), korn, wolle, umland('kraut', 'HERBS', 50)])?.tileId
		).toBe('kraut');
		expect(chooseBuildSite([stadt('a', 100), korn, wolle])?.tileId).toBe('wolle');
		expect(chooseBuildSite([stadt('a', 100), korn])?.tileId).toBe('korn');
	});

	it('baut weiter, wo schon gebaut wird, bis die Kachel voll ist', () => {
		expect(
			chooseBuildSite([stadt('a', 100), stadt('holz', 30), umland('stein', 'STONE', 1)])?.tileId
		).toBe('holz');
	});

	it('weiß keinen Platz, wenn alles voll ist', () => {
		expect(chooseBuildSite([stadt('a', 100), umland('korn', 'GRAIN', 1, 100)])).toBeNull();
	});
});
