import { GRUENAU, type CityBlueprint } from '$lib/db/seed';

/**
 * **Eine zweite Stadt, die es nur in Tests gibt** (0.11.10, Punkt 119).
 *
 * Grünau mit anderem Namen, anderem Umland und anderen Familien — aber **denselben
 * Gassennamen**, mit Absicht: „Am Markt 1" gibt es dann zweimal, und genau daran wäre der
 * Weltaufbau bis 0.11.10 gescheitert. Er suchte die Grundstücke der Stadtgebäude nur nach der
 * Adresse und hätte das Rathaus der zweiten Stadt in die erste gestellt.
 */
export const TALHEIM: CityBlueprint = {
	...GRUENAU,
	name: 'Talheim',
	// Weit genug weg, dass sich kein Umland berührt: fünf Kacheln östlich, zwei nördlich.
	lage: { q: 5, r: -2 },
	umland: GRUENAU.umland.map((ort) => ({ ...ort, name: `${ort.name} bei Talheim` })),
	bevoelkerung: GRUENAU.bevoelkerung.map((person) => ({
		...person,
		lastName: `${person.lastName} aus Talheim`
	}))
};
