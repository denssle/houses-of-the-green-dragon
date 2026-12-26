/**
 * **Reisen** (0.18.0, Punkt 41).
 *
 * Bis hierher war jeder dort, wo er wohnte. Mit dem ersten Dorf gibt es zwei Orte, und wer
 * zwischen ihnen nicht hin und her kann, lebt in zwei Welten, die sich nie berühren: kein
 * Brot aus der Stadt fürs Dorf, kein Holz aus dem Dorf für die Stadt.
 *
 * Eine Reise ist bewusst schlicht: Man bricht auf, ist eine Weile **nirgends** und kommt an.
 * Unterwegs geht nichts, was Anwesenheit verlangt — kein Markt, keine Arbeit, kein Werben.
 * Was man im Gepäck hat, kommt mit, denn das Inventar reist mit seinem Träger.
 */

/**
 * Wie viele Stunden eine Kachel zu Fuß kostet. Eine Kachel ist ein Stück Land mit Feldern,
 * Wald und Weg; zwei Stunden für den Weg hindurch sind ein ordentlicher Fußmarsch. Ein Dorf in
 * drei Kacheln Abstand liegt damit sechs Stunden von der Stadt — ein halber Tag hin.
 */
export const TICKS_PER_HEX = 2;

/** Wie lange eine Reise über so viele Kacheln dauert — mindestens eine Stunde. */
export function travelTicks(distance: number): number {
	return Math.max(1, distance * TICKS_PER_HEX);
}

export type TravelProblem = 'ALREADY_TRAVELING' | 'ALREADY_THERE' | 'NO_SUCH_PLACE' | 'DEAD';

/** Darf er aufbrechen? `undefined` heißt ja. */
export function travelProblem(reise: {
	alive: boolean;
	traveling: boolean;
	here: string;
	destination: string;
	destinationIsTown: boolean;
}): TravelProblem | undefined {
	if (!reise.alive) return 'DEAD';
	if (reise.traveling) return 'ALREADY_TRAVELING';
	if (!reise.destinationIsTown) return 'NO_SUCH_PLACE';
	if (reise.here === reise.destination) return 'ALREADY_THERE';
	return undefined;
}
