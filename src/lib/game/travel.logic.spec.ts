import { describe, expect, it } from 'vitest';
import { travelProblem, travelTicks, TICKS_PER_HEX } from '$lib/game/travel.logic';

describe('travelTicks', () => {
	it('kostet je Kachel zwei Stunden, mindestens eine', () => {
		expect(travelTicks(3)).toBe(3 * TICKS_PER_HEX);
		expect(travelTicks(0)).toBe(1);
	});
});

describe('travelProblem', () => {
	const reise = {
		alive: true,
		traveling: false,
		here: 'gruenau',
		destination: 'talgrund',
		destinationIsTown: true
	};

	it('lässt aufbrechen', () => {
		expect(travelProblem(reise)).toBeUndefined();
	});

	it('nicht zweimal zugleich, nicht dorthin, wo man ist, nur zu einem Ort', () => {
		expect(travelProblem({ ...reise, traveling: true })).toBe('ALREADY_TRAVELING');
		expect(travelProblem({ ...reise, destination: 'gruenau' })).toBe('ALREADY_THERE');
		expect(travelProblem({ ...reise, destinationIsTown: false })).toBe('NO_SUCH_PLACE');
		expect(travelProblem({ ...reise, alive: false })).toBe('DEAD');
	});
});
