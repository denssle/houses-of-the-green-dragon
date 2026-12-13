/**
 * **Das Sechseckraster** (0.12.0, Punkt 31).
 *
 * Axiale Koordinaten `q`/`r`: zwei Zahlen statt drei, die dritte (`s = -q - r`) ergibt sich.
 * Das ist die übliche Schreibweise für Sechseckkarten, und mit ihr sind Nachbarschaft,
 * Abstand und Ringe je eine Zeile — ohne die Sonderfälle versetzter Zeilen, bei denen
 * gerade und ungerade Reihen verschiedene Nachbarn hätten.
 *
 * Warum Sechsecke und nicht Quadrate, steht in `KONZEPT.md`, Abschnitt 2: Alle sechs
 * Nachbarn liegen gleich weit weg, die Diagonale ist keine Sonderregel.
 */
export interface Hex {
	q: number;
	r: number;
}

/**
 * Die sechs Richtungen, im Uhrzeigersinn ab Osten.
 *
 * Die Reihenfolge ist Teil des Vertrags: Das Umland einer Stadt wird in dieser Folge um sie
 * gelegt (`seedCity`, Migration 0034). Wer sie ändert, legt neue Welten anders an als alte.
 */
export const HEX_DIRECTIONS: readonly Hex[] = [
	{ q: 1, r: 0 },
	{ q: 1, r: -1 },
	{ q: 0, r: -1 },
	{ q: -1, r: 0 },
	{ q: -1, r: 1 },
	{ q: 0, r: 1 }
];

/** Ein Schlüssel für Maps und Mengen — Objekte vergleichen sich in JavaScript nicht. */
export function hexKey(hex: Hex): string {
	return `${hex.q},${hex.r}`;
}

export function hexAdd(a: Hex, b: Hex): Hex {
	return { q: a.q + b.q, r: a.r + b.r };
}

/** Wie viele Schritte von Kachel zu Kachel zwischen zwei Lagen liegen. */
export function hexDistance(a: Hex, b: Hex): number {
	const dq: number = a.q - b.q;
	const dr: number = a.r - b.r;
	return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2;
}

export function hexNeighbors(hex: Hex): Hex[] {
	return HEX_DIRECTIONS.map((richtung) => hexAdd(hex, richtung));
}

/**
 * Die Kacheln im Abstand `radius` um `center`, beginnend im Osten, im Uhrzeigersinn.
 * Radius 0 ist die Mitte selbst.
 */
export function hexRing(center: Hex, radius: number): Hex[] {
	if (radius === 0) return [center];
	const ring: Hex[] = [];
	// Vom östlichen Eckpunkt aus: erst nach Nordwest gehen, dann die übrigen fünf Seiten.
	let hex: Hex = { q: center.q + radius, r: center.r };
	for (let seite = 0; seite < 6; seite++) {
		const richtung: Hex = HEX_DIRECTIONS[(seite + 2) % 6];
		for (let schritt = 0; schritt < radius; schritt++) {
			ring.push(hex);
			hex = hexAdd(hex, richtung);
		}
	}
	return ring;
}

/** Alle Kacheln bis zum Abstand `radius`, Ring für Ring von innen nach außen. */
export function hexSpiral(center: Hex, radius: number): Hex[] {
	const alle: Hex[] = [];
	for (let ring = 0; ring <= radius; ring++) alle.push(...hexRing(center, ring));
	return alle;
}
