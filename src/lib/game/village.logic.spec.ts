import { describe, expect, it } from 'vitest';
import {
	FOUNDING_BREAD,
	FOUNDING_MONEY,
	FOUNDING_PLANKS,
	founderProblem,
	foundingSites,
	nameProblem,
	siteProblem,
	chooseVolunteers,
	type Founder,
	type SiteTile,
	type VolunteerCandidate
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

describe('chooseVolunteers (0.17.0)', () => {
	const frei = (id: string, courage: number, werte: Partial<VolunteerCandidate> = {}) => ({
		id,
		spouseId: null,
		isAdult: true,
		isNpc: true,
		isSettled: false,
		ownsHome: false,
		holdsOffice: false,
		courage,
		...werte
	});

	it('nimmt die Mutigsten, höchstens acht', () => {
		const leute = Array.from({ length: 12 }, (_, i) => frei(`p${i}`, 10 + i));
		const gewaehlt = chooseVolunteers(leute);
		expect(gewaehlt).toHaveLength(8);
		expect(gewaehlt[0]).toBe('p11');
		expect(gewaehlt).not.toContain('p0');
	});

	it('lässt die Vorsichtigen, die Sesshaften, die Amtsträger und die Kinder', () => {
		expect(
			chooseVolunteers([
				frei('vorsichtig', -20),
				frei('meister', 50, { isSettled: true }),
				frei('schulze', 50, { holdsOffice: true }),
				frei('kind', 50, { isAdult: false }),
				frei('spieler', 50, { isNpc: false }),
				frei('mutig', 30)
			])
		).toEqual(['mutig']);
	});

	it('wer ein Haus hat, geht erst nach den Besitzlosen — aber er geht', () => {
		expect(chooseVolunteers([frei('haus', 90, { ownsHome: true }), frei('frei', 10)], 1)).toEqual([
			'frei'
		]);
		expect(chooseVolunteers([frei('haus', 90, { ownsHome: true })])).toEqual(['haus']);
	});

	it('ein Paar entscheidet mit dem Mut beider im Mittel', () => {
		expect(
			chooseVolunteers([frei('a', 40, { spouseId: 'b' }), frei('b', -10, { spouseId: 'a' })])
		).toEqual(['a', 'b']);
		expect(
			chooseVolunteers([frei('a', 10, { spouseId: 'b' }), frei('b', -30, { spouseId: 'a' })])
		).toEqual([]);
	});

	it('Ehepaare gemeinsam oder gar nicht', () => {
		expect(
			chooseVolunteers([
				frei('a', 40, { spouseId: 'b' }),
				frei('b', 20, { spouseId: 'a' }),
				frei('c', 50, { spouseId: 'd' }),
				frei('d', 50, { spouseId: 'c', isSettled: true })
			])
		).toEqual(['a', 'b']);
	});

	it('ein Paar passt nicht mehr hinein, ein Einzelner schon', () => {
		const gewaehlt = chooseVolunteers(
			[frei('a', 40, { spouseId: 'b' }), frei('b', 40, { spouseId: 'a' }), frei('c', 10)],
			2
		);
		expect(gewaehlt).toEqual(['a', 'b']);
		expect(
			chooseVolunteers(
				[frei('a', 40, { spouseId: 'b' }), frei('b', 40, { spouseId: 'a' }), frei('c', 10)],
				1
			)
		).toEqual(['c']);
	});
});
