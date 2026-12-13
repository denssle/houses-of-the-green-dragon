import type { RegionType, Terrain } from '$lib/db/attributes/enums';
import {
	hexAdd,
	hexDistance,
	hexKey,
	hexNeighbors,
	hexRing,
	hexSpiral,
	HEX_DIRECTIONS,
	type Hex
} from '$lib/game/hex.logic';
import { seededRoll } from '$lib/game/testRoll';

/**
 * **Die Landschaft** (0.12.0, Punkt 31).
 *
 * Grünau und sein Umland sind von Hand gesetzt; alles darum herum erzeugt dieses Verfahren —
 * aus einer festen Saat, damit die Welt reproduzierbar bleibt und sich messen lässt.
 *
 * **Eigener Würfel, nicht der des Spiels.** Die Karte würfelt mit `MAP_SEED` und nie mit dem
 * `roll` des Weltaufbaus: Jeder Wurf, den sie dem Spiel wegnähme, verschöbe alle folgenden —
 * Anlagen der Gründer, Startkapital, jeder Tick danach. Mit eigenem Würfel kommt eine Welt mit
 * Karte bitgleich heraus wie eine ohne.
 *
 * **Das Verfahren, in drei Strichen:**
 *
 * 1. **Flecken.** Ein paar Dutzend Mittelpunkte mit gewürfelter Art; jede Kachel nimmt die
 *    Art des nächsten, mit etwas Rauschen im Abstand, damit die Grenzen nicht wie mit dem
 *    Zirkel gezogen aussehen. Das gibt Wälder und Wiesen statt eines Schachbretts.
 * 2. **Gebirge in Ketten.** Zwei, drei Grate laufen in einer Richtung über die Karte und biegen
 *    gelegentlich ab — Berge stehen selten einzeln.
 * 3. **Wasser in Läufen.** Ein Fluss quert die Karte von Rand zu Rand.
 *
 * Grat und Fluss halten Abstand zur Mitte: Dort liegt Grünau, und dessen Umland ist von Hand
 * gesetzt. Ein Fluss, der an der Stadtgrenze abreißt, sähe nach einem Fehler aus.
 *
 * Das ist ein erster Wurf. Wie viel von welcher Art es geben soll, ist ein Stellwert wie
 * jeder andere und wird mit dem Warenkatalog (Punkt 15) eingestellt.
 */

/** Die Saat der Karte. Fest, damit jede Welt dieselbe Landschaft bekommt. */
export const MAP_SEED = 13;

/** Wie weit die Karte um die Mitte reicht: 8 Ringe, 217 Kacheln. */
export const MAP_RADIUS = 8;

/** Wie oft welche Art einen Flecken gründet. Gebirge und Wasser kommen vor allem aus 2. und 3. */
const FLECKEN: readonly { art: Terrain; gewicht: number }[] = [
	{ art: 'GRASSLAND', gewicht: 44 },
	{ art: 'FOREST', gewicht: 34 },
	{ art: 'MOUNTAIN', gewicht: 8 },
	{ art: 'SWAMP', gewicht: 10 },
	{ art: 'WATER', gewicht: 4 }
];

/** Eine Kachel je so vielen gründet einen Flecken. */
const KACHELN_JE_FLECK = 5;

/** Wie weit Grat und Fluss von der Mitte wegbleiben. */
const FREIE_MITTE = 2;

function waehle(roll: () => number): Terrain {
	const summe: number = FLECKEN.reduce((s, f) => s + f.gewicht, 0);
	let wurf: number = roll() * summe;
	for (const fleck of FLECKEN) {
		wurf -= fleck.gewicht;
		if (wurf < 0) return fleck.art;
	}
	return FLECKEN[0].art;
}

/**
 * Die Landschaft um `center` bis `radius`, als Map von `hexKey` auf die Art.
 *
 * Rein und ohne Datenbank: dieselben Zahlen, dieselbe Karte.
 */
export function generateLandscape(
	seed: number = MAP_SEED,
	radius: number = MAP_RADIUS,
	center: Hex = { q: 0, r: 0 }
): Map<string, Terrain> {
	const roll = seededRoll(seed);
	const kacheln: Hex[] = hexSpiral(center, radius);
	const aufDerKarte = (hex: Hex): boolean => hexDistance(hex, center) <= radius;
	const frei = (hex: Hex): boolean => hexDistance(hex, center) > FREIE_MITTE;

	// 1. Flecken
	const anzahl: number = Math.max(6, Math.ceil(kacheln.length / KACHELN_JE_FLECK));
	const mitten: { lage: Hex; art: Terrain }[] = [];
	for (let i = 0; i < anzahl; i++) {
		mitten.push({ lage: kacheln[Math.floor(roll() * kacheln.length)], art: waehle(roll) });
	}
	const karte = new Map<string, Terrain>();
	for (const kachel of kacheln) {
		let beste: Terrain = mitten[0].art;
		let naechste: number = Infinity;
		for (const mitte of mitten) {
			const abstand: number = hexDistance(kachel, mitte.lage) + roll() * 1.5;
			if (abstand < naechste) {
				naechste = abstand;
				beste = mitte.art;
			}
		}
		karte.set(hexKey(kachel), beste);
	}

	// 2. Gebirge in Ketten — sie beginnen weiter innen, sonst liefen sie gleich vom Rand.
	const innen: Hex[] = hexSpiral(center, Math.max(1, radius - 3));
	const grate: number = 2 + Math.floor(roll() * 2);
	for (let g = 0; g < grate; g++) {
		let lage: Hex = innen[Math.floor(roll() * innen.length)];
		let richtung: number = Math.floor(roll() * 6);
		const laenge: number = radius + Math.floor(roll() * radius);
		for (let schritt = 0; schritt < laenge && aufDerKarte(lage); schritt++) {
			if (frei(lage)) karte.set(hexKey(lage), 'MOUNTAIN');
			// Jeder vierte Schritt biegt ab, nach links oder rechts, nie zurück.
			if (roll() < 0.25) richtung = (richtung + (roll() < 0.5 ? 1 : 5)) % 6;
			lage = hexAdd(lage, HEX_DIRECTIONS[richtung]);
		}
	}

	// 3. Wasser in Läufen — von einem Punkt am Rand zu einem auf der Gegenseite, nicht genau
	// gegenüber, und mit Schlenkern: Ein Fluss, der schnurgerade läuft, sieht nach Kanal aus.
	const rand: Hex[] = hexRing(center, radius);
	const start: number = Math.floor(roll() * rand.length);
	const quelle: Hex = rand[start];
	const gegenueber: number = start + rand.length / 2 + Math.floor((roll() - 0.5) * radius * 2);
	const muendung: Hex = rand[((gegenueber % rand.length) + rand.length) % rand.length];
	const nass = (hex: Hex): boolean => karte.get(hexKey(hex)) === 'WATER';
	let lage: Hex = quelle;
	for (let schritt = 0; schritt < radius * 6 && hexKey(lage) !== hexKey(muendung); schritt++) {
		karte.set(hexKey(lage), 'WATER');
		const bisher: number = hexDistance(lage, muendung);
		const nachbarn: Hex[] = hexNeighbors(lage).filter(aufDerKarte);
		const naeher: Hex[] = nachbarn.filter((n) => hexDistance(n, muendung) < bisher);
		// Ein Schlenker geht seitwärts, nie zurück und nie in das eigene Bett.
		const seitwaerts: Hex[] = nachbarn.filter(
			(n) => hexDistance(n, muendung) === bisher && !nass(n)
		);
		const kandidaten: Hex[] = seitwaerts.length > 0 && roll() < 0.35 ? seitwaerts : naeher;
		const umDieMitte: Hex[] = kandidaten.filter(frei);
		const wahl: Hex[] = umDieMitte.length > 0 ? umDieMitte : kandidaten;
		if (wahl.length === 0) break;
		lage = wahl[Math.floor(roll() * wahl.length)];
	}
	if (hexKey(lage) === hexKey(muendung)) karte.set(hexKey(lage), 'WATER');

	return karte;
}

/** Welche Art die Kachel einer Region hat — die Stadt steht auf Grasland. */
export const TERRAIN_OF_REGION: Readonly<Record<RegionType, Terrain>> = {
	CITY: 'GRASSLAND',
	FOREST: 'FOREST',
	FIELD: 'GRASSLAND',
	QUARRY: 'MOUNTAIN',
	MINE: 'MOUNTAIN'
};

/**
 * Wo eine Stadt und ihr Umland auf der Karte liegen: die Stadt auf `center`, das Umland in
 * der Reihenfolge des Bauplans auf den Ring darum, ab Osten im Uhrzeigersinn — reicht ein
 * Ring nicht, auf den nächsten. Seed und Migration 0034 legen Grünau damit gleich.
 */
export function placeCity(center: Hex, umland: number): { stadt: Hex; umland: Hex[] } {
	const ringe: number = umland <= 6 ? 1 : 2 + Math.floor((umland - 7) / 12);
	return { stadt: center, umland: hexSpiral(center, ringe).slice(1, 1 + umland) };
}
