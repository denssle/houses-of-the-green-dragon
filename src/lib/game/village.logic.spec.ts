import { describe, expect, it } from 'vitest';
import {
	FOUNDING_BREAD,
	FOUNDING_MONEY,
	FOUNDING_PLANKS,
	founderProblem,
	foundingSites,
	nameProblem,
	siteProblem,
	type Founder,
	type SiteTile
} from '$lib/game/village.logic';
import { hexSpiral } from '$lib/game/hex.logic';

/** Eine Wiese mit Radius 6, Grünau in der Mitte samt Umlandring. */
function karte(): SiteTile[] {
	return hexSpiral({ q: 0, r: 0 }, 6).map((hex) => ({
		...hex,
		terrain: 'GRASSLAND',
		taken: Math.max(Math.abs(hex.q), Math.abs(hex.r), Math.abs(hex.q + hex.r)) <= 1,
		town: hex.q === 0 && hex.r === 0
	}));
}

describe('siteProblem', () => {
	it('nimmt freies Land weit genug von der Stadt', () => {
		expect(siteProblem({ q: 3, r: 0 }, karte())).toBeUndefined();
	});

	it('nicht zu nah an einer Stadt', () => {
		// Zwei von der Mitte: Der Umlandring berührte Grünaus Ring.
		expect(siteProblem({ q: 2, r: 0 }, karte())).toBe('TAKEN');
		const ohneRing = karte().map((k) => ({ ...k, taken: k.town }));
		expect(siteProblem({ q: 2, r: 0 }, ohneRing)).toBe('TOO_CLOSE');
	});

	it('nicht am Rand der Welt — der Ring muss auf der Karte liegen', () => {
		expect(siteProblem({ q: 6, r: 0 }, karte())).toBe('OFF_MAP');
		expect(siteProblem({ q: 9, r: 0 }, karte())).toBe('OFF_MAP');
	});

	it('nicht auf dem Wasser', () => {
		const see = karte().map((k) =>
			k.q === 3 && k.r === 0 ? { ...k, terrain: 'WATER' as const } : k
		);
		expect(siteProblem({ q: 3, r: 0 }, see)).toBe('WATER');
	});

	it('listet alle Plätze, die gehen', () => {
		const plaetze = foundingSites(karte());
		expect(plaetze).toContainEqual({ q: 3, r: 0 });
		expect(plaetze).not.toContainEqual({ q: 0, r: 0 });
		expect(plaetze).not.toContainEqual({ q: 6, r: 0 });
	});
});

describe('founderProblem', () => {
	const bereit: Founder = {
		isPlayer: true,
		isAdult: true,
		alive: true,
		money: FOUNDING_MONEY,
		bread: FOUNDING_BREAD,
		planks: FOUNDING_PLANKS,
		hasFounded: false
	};

	it('lässt gründen, wer alles mitbringt', () => {
		expect(founderProblem(bereit)).toBeUndefined();
	});

	it('verlangt Geld, Brot und Bretter', () => {
		expect(founderProblem({ ...bereit, money: FOUNDING_MONEY - 1 })).toBe('NOT_ENOUGH_MONEY');
		expect(founderProblem({ ...bereit, bread: FOUNDING_BREAD - 1 })).toBe('NOT_ENOUGH_BREAD');
		expect(founderProblem({ ...bereit, planks: FOUNDING_PLANKS - 1 })).toBe('NOT_ENOUGH_PLANKS');
	});

	it('einmal im Leben', () => {
		expect(founderProblem({ ...bereit, hasFounded: true })).toBe('ALREADY_FOUNDED');
	});

	it('vorerst nur Spieler, und nur Erwachsene', () => {
		expect(founderProblem({ ...bereit, isPlayer: false })).toBe('NOT_A_PLAYER');
		expect(founderProblem({ ...bereit, isAdult: false })).toBe('TOO_YOUNG');
	});
});

describe('nameProblem', () => {
	it('nimmt einen Ortsnamen', () => {
		expect(nameProblem('Talheim')).toBeUndefined();
		expect(nameProblem('Groß-Ellern')).toBeUndefined();
		expect(nameProblem('Bad Mühlen')).toBeUndefined();
	});

	it('und sonst nichts', () => {
		expect(nameProblem(' ')).toBe('EMPTY');
		expect(nameProblem('A'.repeat(31))).toBe('TOO_LONG');
		expect(nameProblem('<script>')).toBe('INVALID');
		expect(nameProblem('Dorf 2')).toBe('INVALID');
	});
});
