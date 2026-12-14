import type { ResourceType, Terrain } from '$lib/db/attributes/enums';

/**
 * **Die Tragfähigkeit einer Kachel** (0.13.0, Punkt 31).
 *
 * Entschieden am 14.12.2026 mit Dominik:
 *
 * - **Eine Kachel fasst 100 Bauplätze.** Ist die Stadtkachel voll, wird auf einer Nachbarkachel
 *   weitergebaut. Grünau stand an diesem Tag bei 98 — die erste Grenze liegt also in
 *   absehbarer Spielzeit, wie Punkt 31 es verlangt.
 * - **Jeder Bauplatz auf einer Kachel mindert, was sie hergibt**, nach `1 − (n/100)²`: Die ersten
 *   Häuser kosten fast nichts, die letzten alles. Dann entsteht der dichte Kern von selbst —
 *   wer verdichtet, kostet die Stadt wenig, wer sich ins Grüne setzt, nimmt allen den Ertrag.
 * - **Eine Grenze für Menschen gibt es nicht.** Sie ergibt sich aus dem Ertrag: weniger Acker,
 *   weniger Korn, teureres Brot. Wohin das die Leute treibt, entscheiden später Zufriedenheit
 *   und Wegzug (Punkte 126, 127, 129).
 */
export const TILE_CAPACITY = 100;

/** Wie viel eine Kachel mit `buildingPlots` Bauplätzen noch hergibt, zwischen 0 und 1. */
export function landYieldFactor(buildingPlots: number): number {
	const anteil: number = Math.min(1, Math.max(0, buildingPlots) / TILE_CAPACITY);
	return 1 - anteil * anteil;
}

/** Was auf einer freien Kachel gebaut werden darf — nicht ins Wasser, nicht in Sumpf und Fels. */
export const BUILDABLE_TERRAINS: readonly Terrain[] = ['GRASSLAND', 'FOREST'];

/**
 * **Was zuletzt geopfert wird** (Dominik, 14.12.2026): „Wenn man sich so von der
 * Nahrungsproduktion abschneidet, wäre das schlecht.“ Das Korn ist die Nahrung, die Wolle
 * das Gewand — beides Grundbedürfnisse (`need.logic.ts`, `attire.logic.ts`). Je weiter hinten,
 * desto später wird darauf gebaut.
 */
const GRUNDBEDARF: readonly ResourceType[] = ['WOOL', 'GRAIN'];

/** Eine Kachel, auf der eine Stadt als Nächstes bauen könnte. */
export interface BuildSite {
	tileId: string;
	/** Bauplätze, die schon darauf liegen. */
	load: number;
	/**
	 * `CITY`: schon Stadt. `FREE`: unbesiedelt, kostet keinen Ertrag. `UMLAND`: trägt Äcker,
	 * Wald oder Gruben der Stadt, die mit jedem Bauplatz weniger hergeben.
	 */
	kind: 'CITY' | 'FREE' | 'UMLAND';
	/** Was das Umland hergibt — nur bei `UMLAND`. */
	resource?: ResourceType | null;
	/** Der billigste Marktpreis dieser Ware in der Stadt; fehlt er, ist sie knapp. */
	price?: number | null;
}

/**
 * **Wohin der nächste Bauplatz kommt.** Die Reihenfolge:
 *
 * 1. Eine Kachel, die schon Stadt ist und noch Platz hat — die vollste zuerst, damit sich
 *    der Kern füllt, bevor ein neuer anfängt.
 * 2. Eine freie Nachbarkachel: Sie kostet niemanden etwas.
 * 3. Umland, dessen Ware kein Grundbedarf ist — die billigste zuerst, denn was im Überfluss da
 *    ist, vermisst man am wenigsten. Ohne Angebot gilt eine Ware als knapp.
 * 4. Das Umland mit Wolle, zuletzt das mit Korn.
 *
 * Innerhalb einer Stufe entscheidet die Kennung, damit die Wahl nicht vom Zufall der
 * Abfragereihenfolge abhängt. Volle Kacheln kommen nicht in Frage; bleibt nichts, ist `null`
 * die Antwort, und die Stadt kann nicht mehr wachsen.
 */
export function chooseBuildSite(sites: readonly BuildSite[]): BuildSite | null {
	const offen: BuildSite[] = sites.filter((s) => s.load < TILE_CAPACITY);
	const rang = (s: BuildSite): number => {
		if (s.kind === 'CITY') return 0;
		if (s.kind === 'FREE') return 1;
		const grund: number = s.resource ? GRUNDBEDARF.indexOf(s.resource) : -1;
		return grund === -1 ? 2 : 3 + grund;
	};
	const preis = (s: BuildSite): number => s.price ?? Infinity;
	const sortiert: BuildSite[] = [...offen].sort(
		(a, b) =>
			rang(a) - rang(b) ||
			(rang(a) === 0 ? b.load - a.load : 0) ||
			(rang(a) === 2 ? preis(a) - preis(b) : 0) ||
			a.tileId.localeCompare(b.tileId)
	);
	return sortiert[0] ?? null;
}
