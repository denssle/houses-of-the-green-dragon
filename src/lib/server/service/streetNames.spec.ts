import { describe, expect, it } from 'vitest';
import { freieAdresse } from '$lib/server/service/auctionService';

describe('Neue Adressen (0.14.1)', () => {
	it('füllt erst die Gasse, dann beginnt sie die nächste', () => {
		expect(freieAdresse(new Set())).toBe('Neustadt 1');
		expect(freieAdresse(new Set(['Neustadt 1', 'Neustadt 2', 'Neustadt 3', 'Neustadt 4']))).toBe(
			'Hinter der Mauer 1'
		);
	});

	it('vergibt auch nach fünfhundert Grundstücken keine Adresse zweimal', () => {
		const vergeben = new Set<string>();
		for (let i = 0; i < 500; i++) vergeben.add(freieAdresse(vergeben));
		expect(vergeben.size).toBe(500);
	});
});
