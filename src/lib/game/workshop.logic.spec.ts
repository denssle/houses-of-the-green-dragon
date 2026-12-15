import { describe, expect, it } from 'vitest';
import { chooseWorkshop, inputPurchase, type WorkshopOption } from '$lib/game/workshop.logic';

const betrieb = (id: string, werte: Partial<WorkshopOption> = {}): WorkshopOption => ({
	id,
	underConstruction: false,
	hasStock: false,
	workable: true,
	available: 100,
	...werte
});

describe('In welchem Betrieb einer arbeitet', () => {
	it('geht dorthin, wovon es in der Stadt am wenigsten gibt', () => {
		// Hartmut: 716 Brote am Markt, kein Brett.
		expect(
			chooseWorkshop([
				betrieb('Bäckerei', { available: 716 }),
				betrieb('Zimmerei', { available: 0 })
			])
		).toBe('Zimmerei');
	});

	it('verkauft zuerst, was schon im Lager liegt', () => {
		expect(
			chooseWorkshop([
				betrieb('Zimmerei', { available: 0 }),
				betrieb('Bäckerei', { hasStock: true })
			])
		).toBe('Bäckerei');
	});

	it('lässt liegen, wo die Zutat fehlt, und die Baustelle erst recht', () => {
		expect(
			chooseWorkshop([
				betrieb('Baustelle', { underConstruction: true, available: 0 }),
				betrieb('Küche', { workable: false, available: 0 }),
				betrieb('Bäckerei')
			])
		).toBe('Bäckerei');
	});

	it('bleibt bei Gleichstand in der Reihenfolge, und ohne Betrieb gibt es keine Wahl', () => {
		expect(chooseWorkshop([betrieb('A'), betrieb('B')])).toBe('A');
		expect(chooseWorkshop([])).toBeUndefined();
	});
});

describe('Wie viel Zutat einer auf einmal kauft', () => {
	const markt = {
		missing: 2,
		perCycle: 2,
		offered: 1400,
		price: 2,
		money: 800,
		reserve: 40,
		inventoryFree: 50
	};

	it('kauft für vier Durchgänge, wo reichlich liegt', () => {
		expect(inputPurchase(markt)).toBe(8);
	});

	it('nimmt höchstens ein Viertel des Angebots — ein Durchgang geht immer', () => {
		expect(inputPurchase({ ...markt, offered: 20 })).toBe(5);
		expect(inputPurchase({ ...markt, offered: 3 })).toBe(2);
		expect(inputPurchase({ ...markt, offered: 1 })).toBe(1);
	});

	it('legt Vorrat nur von dem an, was über der Rücklage liegt', () => {
		expect(inputPurchase({ ...markt, money: 46 })).toBe(3);
		expect(inputPurchase({ ...markt, money: 10 })).toBe(2);
		expect(inputPurchase({ ...markt, money: 1 })).toBe(0);
	});

	it('kauft nicht mehr, als in die Kammer passt', () => {
		expect(inputPurchase({ ...markt, inventoryFree: 3 })).toBe(3);
	});
});
