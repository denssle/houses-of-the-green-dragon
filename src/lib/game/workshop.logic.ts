/**
 * **In welchem seiner Betriebe einer heute arbeitet** (0.14.1).
 *
 * Bis dahin sah ein NPC nur den ersten Betrieb, den die Datenbank ihm nannte. In Grünau besaß
 * ein Mann mit 2000 Münzen eine Alchemistenküche, zwei Bäckereien und die einzige ausgebaute
 * Zimmerei — und die stand still, während zwei Familien nicht bauen konnten, weil es keine
 * Bretter gab.
 */

/**
 * Ab welchem Bestand eine Ware in der Stadt nicht mehr als knapp gilt. Zwölf Bretter reichen
 * für ein kleines Haus samt einer Ausbesserung; darunter wartet der Nächste schon wieder.
 */
export const SCARCE_BELOW = 12;

export interface WorkshopOption {
	id: string;
	underConstruction: boolean;
	/** Liegt fertige Ware im Lager, die noch kein Schild hat? */
	hasStock: boolean;
	/** Kann er arbeiten — hat er die Zutaten, oder gibt es sie zu kaufen? */
	workable: boolean;
	/** Wie viel vom Erzeugnis in der Stadt zu haben ist, die eigene Ware eingerechnet. */
	available: number;
}

/**
 * Die Wahl, in dieser Folge:
 *
 * 1. Wo Ware liegt, wird verkauft — sie nützt im Lager niemandem.
 * 2. Wo gearbeitet werden kann, und zwar dort, wovon es in der Stadt am wenigsten gibt.
 * 3. Wo nichts geht, und zuletzt die Baustelle.
 *
 * Bei Gleichstand bleibt die Reihenfolge, in der die Betriebe hereinkommen. Wer nur einen hat,
 * bekommt ihn — an seinem Verhalten ändert sich nichts.
 */
export function chooseWorkshop(options: readonly WorkshopOption[]): string | undefined {
	const rang = (o: WorkshopOption): number => {
		if (o.underConstruction) return 3;
		if (o.hasStock) return 0;
		return o.workable ? 1 : 2;
	};
	return [...options].sort(
		(a, b) => rang(a) - rang(b) || (rang(a) === 1 ? a.available - b.available : 0)
	)[0]?.id;
}

/** Für wie viele Durchgänge einer höchstens auf einmal einkauft. */
export const INPUT_CYCLES = 4;

/** Welchen Teil eines Angebots er dafür höchstens nimmt. */
const VORRAT_ANTEIL = 0.25;

/**
 * **Wie viel Zutat einer auf einmal kauft** (0.14.1).
 *
 * Bis dahin war es genau ein Durchgang, also zwei Stämme. Ein Zimmermann mit 800 Münzen und 51
 * ungenutzten Aktionspunkten lief deshalb für je drei Bretter einmal zum Markt. Der Grund für
 * die Grenze gilt weiter — niemand soll dem Nächsten das Mehl wegkaufen und sein Geld in Vorrat
 * binden. Deshalb ist der Vorrat doppelt gedeckelt: höchstens ein Viertel des Angebots, und nur
 * mit Geld, das über der Rücklage liegt. Ein Durchgang geht immer, wie bisher.
 */
export function inputPurchase(lage: {
	/** Was zum nächsten Durchgang fehlt. */
	missing: number;
	/** Was ein Durchgang davon verbraucht. */
	perCycle: number;
	offered: number;
	price: number;
	money: number;
	reserve: number;
	inventoryFree: number;
}): number {
	const vorrat: number = Math.min(
		lage.missing + (INPUT_CYCLES - 1) * lage.perCycle,
		Math.floor(lage.offered * VORRAT_ANTEIL),
		Math.floor((lage.money - lage.reserve) / lage.price)
	);
	return Math.max(
		0,
		Math.min(
			Math.max(lage.missing, vorrat),
			lage.offered,
			Math.floor(lage.money / lage.price),
			lage.inventoryFree
		)
	);
}
