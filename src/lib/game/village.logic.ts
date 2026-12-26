/**
 * **Ein Dorf gründen** (0.16.0, Punkt 119).
 *
 * Bis hierher gab es eine Stadt, und wer in der Welt etwas Eigenes wollte, fand es in Grünau
 * oder nirgends. Ein Dorf ist der kleinste Ort, den man gründen kann: ein Platz mit Rathaus und
 * Markt, vier Bauplätze, ein Acker und ein Stück Wald davor. Wer gründet, bringt Geld, Brot und
 * Holz für sein Haus mit und wird Schulze. So beschlossen am 15.12.2026:
 *
 * - **Was es kostet:** Geld, Brot und Baumaterial bringt der Gründer selbst mit — etwas, das man
 *   einmal im Leben tut, und deshalb auch nur einmal darf.
 * - **Wo:** auf freiem Land, weit genug von jedem anderen Ort, dass sich das Umland nicht ins
 *   Gehege kommt.
 *
 * Mitziehende Freiwillige, gründende NPCs und das Reisen zwischen den Orten kommen danach.
 */

import { hexDistance, hexKey, hexSpiral, type Hex } from '$lib/game/hex.logic';
import type { Terrain } from '$lib/db/attributes/enums';

/**
 * Was der Gründer in die Dorfkasse legt. Damit bezahlt das Dorf seine ersten Ausbesserungen und
 * Löhne — ohne Kasse gäbe es dort, wie in Grünau vor 5.26, keine einzige Lohnarbeit.
 */
export const FOUNDING_MONEY = 200;

/** Proviant für die ersten Wochen, bis der Acker trägt: so viel Brot muss er dabeihaben. */
export const FOUNDING_BREAD = 10;

/** Bretter für das eigene Haus — eine Kate braucht vier (`materialFor(100, 'RESIDENCE')`). */
export const FOUNDING_PLANKS = 4;

/**
 * **Wie weit ein Dorf von jedem anderen Ort weg sein muss** — gemessen von seiner Mitte zur
 * nächsten Kachel, die schon einer Stadt gehört. Drei heißt: Zwischen dem Umlandring des Dorfes
 * und dem fremden Ort liegt mindestens eine freie Kachel, auf die beide wachsen können.
 */
export const MIN_DISTANCE_TO_TOWN = 3;

/** Wie viele Kacheln ein Dorf belegt: seine Mitte und zwei im Ring (Acker und Wald). */
export const VILLAGE_UMLAND_TILES = 2;

export interface SiteTile {
	q: number;
	r: number;
	terrain: Terrain;
	/** Gehört die Kachel schon einem Ort? */
	taken: boolean;
	/** Gehört sie einer Stadt (nicht bloß einem Umland)? */
	town: boolean;
}

export type SiteProblem = 'OFF_MAP' | 'WATER' | 'TAKEN' | 'TOO_CLOSE';

/**
 * **Taugt diese Kachel als Dorfplatz?** `undefined` heißt ja.
 *
 * Die Mitte und ihr ganzer erster Ring müssen frei und auf der Karte sein: Das Umland eines
 * Dorfes liegt dort, und wer später wächst, braucht dort Platz. Auf dem Wasser gründet man
 * nicht. Und keine Stadtkachel darf näher liegen als `MIN_DISTANCE_TO_TOWN`.
 */
export function siteProblem(center: Hex, tiles: readonly SiteTile[]): SiteProblem | undefined {
	const nachLage = new Map<string, SiteTile>(tiles.map((k) => [hexKey(k), k]));
	const mitte = nachLage.get(hexKey(center));
	if (!mitte) return 'OFF_MAP';
	if (mitte.terrain === 'WATER') return 'WATER';
	for (const hex of hexSpiral(center, 1)) {
		const kachel = nachLage.get(hexKey(hex));
		if (!kachel) return 'OFF_MAP';
		if (kachel.taken) return 'TAKEN';
	}
	for (const kachel of tiles) {
		if (kachel.town && hexDistance(center, kachel) < MIN_DISTANCE_TO_TOWN) return 'TOO_CLOSE';
	}
	return undefined;
}

/** Alle Kacheln, auf denen man heute ein Dorf gründen könnte. */
export function foundingSites(tiles: readonly SiteTile[]): Hex[] {
	return tiles.filter((k) => siteProblem(k, tiles) === undefined).map(({ q, r }) => ({ q, r }));
}

export interface Founder {
	isPlayer: boolean;
	isAdult: boolean;
	alive: boolean;
	money: number;
	bread: number;
	planks: number;
	/** Hat er schon einmal ein Dorf gegründet? */
	hasFounded: boolean;
}

export type FounderProblem =
	| 'NOT_A_PLAYER'
	| 'TOO_YOUNG'
	| 'DEAD'
	| 'ALREADY_FOUNDED'
	| 'NOT_ENOUGH_MONEY'
	| 'NOT_ENOUGH_BREAD'
	| 'NOT_ENOUGH_PLANKS';

/**
 * **Darf er gründen?** `undefined` heißt ja.
 *
 * Vorerst nur Spieler: NPCs, die auswandern, gehören zum nächsten Schritt — sie brauchen eine
 * Entscheidungsregel, und die soll erst gebaut werden, wenn ein Spielerdorf zeigt, wie es einem
 * Dorf ergeht.
 */
export function founderProblem(gruender: Founder): FounderProblem | undefined {
	if (!gruender.alive) return 'DEAD';
	if (!gruender.isPlayer) return 'NOT_A_PLAYER';
	if (!gruender.isAdult) return 'TOO_YOUNG';
	if (gruender.hasFounded) return 'ALREADY_FOUNDED';
	if (gruender.money < FOUNDING_MONEY) return 'NOT_ENOUGH_MONEY';
	if (gruender.bread < FOUNDING_BREAD) return 'NOT_ENOUGH_BREAD';
	if (gruender.planks < FOUNDING_PLANKS) return 'NOT_ENOUGH_PLANKS';
	return undefined;
}

export type NameProblem = 'EMPTY' | 'TOO_LONG' | 'INVALID';

/**
 * **Wie ein Dorf heißen darf.** Buchstaben, Leerzeichen und Bindestriche, zwei bis dreißig
 * Zeichen — ein Ortsname, kein Satz. Ob er schon vergeben ist, weiß nur die Datenbank.
 */
export function nameProblem(name: string): NameProblem | undefined {
	const sauber: string = name.trim();
	if (sauber.length < 2) return 'EMPTY';
	if (sauber.length > 30) return 'TOO_LONG';
	if (!/^[\p{L}][\p{L} -]*[\p{L}]$/u.test(sauber)) return 'INVALID';
	return undefined;
}

// --- Wer mitzieht (0.17.0) -------------------------------------------------------------

/** Höchstens so viele Erwachsene ziehen außer der Familie des Gründers mit. */
export const VOLUNTEERS_MAX = 8;

/**
 * Ab welchem Mut einer überhaupt mitgeht. Null ist die Mitte: Wer eher vorsichtig ist, bleibt,
 * wo er sein Auskommen kennt — auch ohne Haus.
 */
export const VOLUNTEER_COURAGE = 0;

export interface VolunteerCandidate {
	id: string;
	spouseId: string | null;
	isAdult: boolean;
	isNpc: boolean;
	/** Hat er einen Betrieb oder eine Pacht? Dann bleibt er — davon lebt er. */
	isSettled: boolean;
	/** Besitzt er ein Wohnhaus? Dann geht er nur, wenn sich niemand Freieres findet. */
	ownsHome: boolean;
	/** Trägt er ein Amt in der alten Stadt? */
	holdsOffice: boolean;
	courage: number;
}

/**
 * **Wer mit dem Gründer zieht** (0.17.0, Punkt 119) — die Ids der Erwachsenen.
 *
 * Beschlossen am 15.12.2026: fünf bis acht Freiwillige, am liebsten Leute ohne Haus und Betrieb.
 * Hier heißt das:
 *
 * - **Wer von einem Betrieb oder einer Pacht lebt, bleibt**, ebenso wer ein Amt trägt: Davon
 *   hängt die Stadt ab, und der Betrieb stünde sonst still.
 * - **Wer nichts besitzt, geht zuerst; wer nur ein Wohnhaus hat, danach.** Das Haus behält er,
 *   wie der Gründer das seine. Die erste Fassung ließ nur Besitzlose ziehen — und in Grünau
 *   hatte im Dezember 2026 jeder Erwachsene bis auf einen ein Haus, mitgekommen wäre niemand.
 * - **Die Mutigen zuerst** — die erste Handlung, an der der Mut hängt. Wer vorsichtig ist
 *   (`VOLUNTEER_COURAGE`), geht gar nicht.
 * - **Ehepaare gemeinsam oder gar nicht**, mit dem Mut beider im Mittel. Zählt der Partner nicht
 *   als frei, bleibt auch der andere; und ein Paar nimmt zwei Plätze.
 *
 * Kinder unter sechzehn ziehen mit ihren Eltern und zählen nicht mit — das ist Sache des Dienstes.
 */
export function chooseVolunteers(
	candidates: readonly VolunteerCandidate[],
	max: number = VOLUNTEERS_MAX
): string[] {
	const nachId = new Map(candidates.map((c) => [c.id, c]));
	const frei = (c: VolunteerCandidate | undefined): boolean =>
		c !== undefined && c.isNpc && c.isAdult && !c.isSettled && !c.holdsOffice;

	// Ein Paar ist eine Einheit; es entscheidet gemeinsam, mit dem Mut beider im Mittel.
	const einheiten: { ids: string[]; courage: number; hausbesitz: boolean }[] = [];
	const gesehen = new Set<string>();
	for (const c of candidates) {
		if (gesehen.has(c.id) || !frei(c)) continue;
		if (c.spouseId) {
			const partner = nachId.get(c.spouseId);
			if (!frei(partner)) continue;
			gesehen.add(c.id).add(partner!.id);
			einheiten.push({
				ids: [c.id, partner!.id],
				courage: (c.courage + partner!.courage) / 2,
				hausbesitz: c.ownsHome || partner!.ownsHome
			});
		} else {
			gesehen.add(c.id);
			einheiten.push({ ids: [c.id], courage: c.courage, hausbesitz: c.ownsHome });
		}
	}

	einheiten.sort(
		(a, b) =>
			Number(a.hausbesitz) - Number(b.hausbesitz) ||
			b.courage - a.courage ||
			a.ids[0].localeCompare(b.ids[0])
	);
	const gewaehlt: string[] = [];
	for (const einheit of einheiten) {
		if (einheit.courage <= VOLUNTEER_COURAGE) continue;
		if (gewaehlt.length + einheit.ids.length > max) continue;
		gewaehlt.push(...einheit.ids);
	}
	return gewaehlt;
}
