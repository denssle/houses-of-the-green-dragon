import { describe, expect, it } from 'vitest';
import {
	chooseSecondWorkshop,
	chooseWorkshop,
	inputPurchase,
	type SecondWorkshopOption,
	type WorkshopOption
} from '$lib/game/workshop.logic';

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

describe('chooseSecondWorkshop (0.15.0)', () => {
	const kueche: SecondWorkshopOption = {
		optionId: 12,
		price: 210,
		stock: 12,
		inputStock: 4800,
		inputPerCycle: 3,
		skill: 0,
		underConstruction: false,
		existing: 1
	};
	const baeckerei: SecondWorkshopOption = { ...kueche, optionId: 5, price: 220, stock: 1000 };

	it('wählt, was knapp ist und wofür es Zutaten gibt', () => {
		expect(chooseSecondWorkshop([baeckerei, kueche], 80)?.optionId).toBe(12);
	});

	it('baut nichts, wovon die Stadt genug hat', () => {
		expect(chooseSecondWorkshop([baeckerei], 80)).toBeUndefined();
	});

	it('baut nichts, dessen Zutat fehlt', () => {
		expect(chooseSecondWorkshop([{ ...kueche, inputStock: 5 }], 80)).toBeUndefined();
	});

	it('wartet, solange schon einer an so einem baut', () => {
		expect(chooseSecondWorkshop([{ ...kueche, underConstruction: true }], 80)).toBeUndefined();
	});

	it('nimmt das Handwerk, das er kann, vor dem knapperen', () => {
		const muehle: SecondWorkshopOption = { ...kueche, optionId: 4, stock: 20, skill: 5 };
		expect(chooseSecondWorkshop([kueche, muehle], 80)?.optionId).toBe(4);
	});

	it('gründet nicht mehr, als die Stadt trägt', () => {
		// Achtzig Erwachsene tragen zwei Küchen: Der zweiten steht nichts im Weg, der dritten schon.
		expect(chooseSecondWorkshop([kueche], 80)?.optionId).toBe(12);
		expect(chooseSecondWorkshop([{ ...kueche, existing: 2 }], 80)).toBeUndefined();
		expect(chooseSecondWorkshop([{ ...kueche, existing: 2 }], 81)?.optionId).toBe(12);
	});
});
