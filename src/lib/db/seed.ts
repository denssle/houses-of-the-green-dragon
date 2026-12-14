import { WAISENHAUS_OPTION_ID } from '$lib/game/guardianship.logic';
import type { RegionType, ResourceType } from '$lib/db/attributes/enums';
import { randomUUID } from 'node:crypto';
import { randomPersonality } from '$lib/game/personality.logic';
import { FOUNDER_PROVISIONS, SATIETY_MAX } from '$lib/game/need.logic';
import { Inventory } from '$lib/db/model/inventory';
import { Building } from '$lib/db/model/building';
import { Character } from '$lib/db/model/character';
import { Dynasty } from '$lib/db/model/dynasty';
import { Plot } from '$lib/db/model/plot';
import { Region } from '$lib/db/model/region';
import { RegionLink } from '$lib/db/model/regionLink';
import { Tile } from '$lib/db/model/tile';
import { tileId } from '$lib/db/attributes/tile.attributes';
import { hexKey, type Hex } from '$lib/game/hex.logic';
import { generateLandscape, placeCity, TERRAIN_OF_REGION } from '$lib/game/landscape.logic';
import { World } from '$lib/db/model/world';
import { WORLD_ID } from '$lib/db/attributes/world.attributes';
import { TICKS_PER_YEAR, yearsToTicks } from '$lib/game/time';

/**
 * Der Weltaufbau.
 *
 * Ohne ihn gibt es keinen Ort, an dem ein Charakter stehen könnte — `RegionId` ist
 * Pflicht. Läuft beim Serverstart und ist **wiederholbar**: Steht die Weltzeit schon,
 * passiert nichts. Ein zweiter Aufruf darf keine zweite Stadt anlegen.
 *
 * Die Welt beginnt nicht bei Tick null, sondern mit hundert Spieljahren im Rücken. Sonst
 * müssten die Geburtstage der Bevölkerung negativ sein — und eine Stadt, die es angeblich
 * erst seit gestern gibt, in der aber Fünfzigjährige wohnen, wäre auch erzählerisch
 * schief.
 */
export const WORLD_STARTS_AT_TICK = yearsToTicks(100);

/**
 * **Die Blaupause einer Stadt** (0.11.10, Punkt 119).
 *
 * Bis dahin war der Weltaufbau Grünau: Name, Gassen, Umland, Stadtgebäude und Gründer
 * standen als feste Konstanten in `seedWorld`. Jetzt ist Grünau ein Datensatz dieser Form,
 * und `seedCity` legt jede Stadt an, die man ihr gibt. Die zweite Stadt ist damit eine
 * Frage von Daten, nicht von Code.
 */
export interface CityBlueprint {
	name: string;
	/** Wo die Stadt auf der Karte steht (0.12.0); ihr Umland liegt im Ring darum. */
	lage: Hex;
	/** Je Gasse entstehen vier Grundstücke. */
	gassen: readonly string[];
	umland: readonly {
		name: string;
		type: Exclude<RegionType, 'CITY'>;
		resource: ResourceType;
		distance: number;
		flaechen: number;
	}[];
	/** Die Adressen müssen in den Gassen liegen. */
	stadtgebaeude: readonly { optionId: number; name: string; adresse: string }[];
	bevoelkerung: readonly {
		firstName: string;
		lastName: string;
		gender: 'MALE' | 'FEMALE';
		age: number;
		unternehmend: boolean;
	}[];
	kasse: number;
}

/** Die Startstadt und ihr Umland. Weitere Orte sind später je eine Zeile mehr. */
const UMLAND = [
	{ name: 'Eichwald', type: 'FOREST', resource: 'WOOD', distance: 2, flaechen: 2 },
	{ name: 'Steinbruch am Hang', type: 'QUARRY', resource: 'STONE', distance: 3, flaechen: 1 },
	{ name: 'Mühlenfeld', type: 'FIELD', resource: 'GRAIN', distance: 2, flaechen: 3 },
	// Mit der Baukette (4.10): Ohne Grube kein Erz, ohne Erz kein Eisen — und ohne Eisen
	// hält kein Haus zusammen.
	{ name: 'Erzgrube', type: 'MINE', resource: 'ORE', distance: 4, flaechen: 1 },
	// Mit Schneider und Alchemist (4.11).
	{ name: 'Schafweide', type: 'FIELD', resource: 'WOOL', distance: 2, flaechen: 2 },
	{ name: 'Kräuterwiese', type: 'FIELD', resource: 'HERBS', distance: 3, flaechen: 1 }
] as const;

/** Die Gassen der Startstadt. Je Eintrag entstehen vier Grundstücke. */
const GASSEN = ['Am Markt', 'Gerbergasse', 'Töpferweg'] as const;

/**
 * Was der Stadt von Anfang an gehört.
 *
 * Ohne diese beiden Häuser wäre die Welt eine Sackgasse: Wer neu anfängt, hat zehn
 * Münzen und findet nichts, womit er mehr verdienen könnte — kein Betrieb, keine Arbeit,
 * kein Grundstück in Reichweite. Das Konzept nennt genau diesen Weg für Neulinge: als
 * Angestellter anfangen und Geld verdienen. Die städtische Schmiede ist der Anfang davon
 * (siehe Punkt 14 in `OFFENE_PUNKTE.md`, der die Starthilfe endgültig regelt).
 */
/**
 * In welchem Zustand die Stadt bei Weltbeginn steht.
 *
 * Gut in Schuss, aber nicht neu: Dreißig Punkte Arbeit an vier Bauten sind etwa
 * vierundzwanzig Schichten — genug, dass ein Ankömmling sich sein erstes Grundstück
 * erarbeiten kann (das kostet dreizehn), und wenig genug, dass die Stadtkasse es trägt.
 */
export const STADT_BEI_WELTBEGINN = 70;

/**
 * Was in der Stadtkasse liegt, wenn die Welt beginnt.
 *
 * **Eine Stadt, die schon steht, hat Rücklagen** — und sie braucht sie: Seit 5.26 zahlt sie
 * ihre Instandsetzung an Menschen statt an niemanden, und mit leerer Kasse gäbe es keine
 * Lohnarbeit. Der Rundlauf hat das gezeigt: Der Knopf war da, die Handlung scheiterte an
 * `EMPLOYER_BROKE`, und ein neuer Spieler stand ohne Verdienst da.
 *
 * Zweihundert Münzen — genug für die vierundzwanzig Schichten, die ihre Bauten brauchen,
 * und wenig genug, dass ein Bürgermeister damit haushalten muss. Danach lebt sie von ihren
 * Einnahmen: Zehnt, Standgeld, Pacht, Einzugsgeld.
 */
export const STADTKASSE_BEI_WELTBEGINN = 200;

const STADTGEBAEUDE = [
	{ optionId: 0, name: 'Rathaus', adresse: 'Am Markt 1' },
	{ optionId: 2, name: 'Städtische Schmiede', adresse: 'Am Markt 2' },
	{ optionId: 3, name: 'Städtische Unterkunft', adresse: 'Am Markt 3' },
	{ optionId: 6, name: 'Marktplatz', adresse: 'Am Markt 4' },
	{ optionId: WAISENHAUS_OPTION_ID, name: 'Städtisches Waisenhaus', adresse: 'Gerbergasse 1' }
] as const;

/**
 * Die NPCs, die die Stadt von Anfang an bevölkern — Kundschaft, Arbeitskraft, Wähler.
 *
 * **Jeder gründet sein eigenes Haus** (5.10). Der Nachname ist der Hausname, und damit
 * gehört ausnahmslos jeder Charakter zu einem Haus — was das Konzept ohnehin behauptete,
 * mit den Fremd-NPCs als Ausnahme. Die Ausnahme ist gefallen.
 *
 * Eigene Häuser und keine geteilten: Bei einer Heirat behält jeder das seine (kein
 * Geschlecht heiratet hinein), und Familien entstehen dort, wo Kinder zur Welt kommen.
 * Zwei Fremde, die zufällig denselben Nachnamen trügen, wären dagegen eine Verwandtschaft,
 * die es nicht gibt.
 *
 * Die Namen nach dem, was man tut — so entstanden Familiennamen in einer Stadt dieser Zeit.
 */
const BEVOELKERUNG = [
	{ firstName: 'Alheid', lastName: 'Steinmetz', gender: 'FEMALE', age: 52, unternehmend: true },
	{ firstName: 'Bertram', lastName: 'Schmied', gender: 'MALE', age: 47, unternehmend: false },
	{ firstName: 'Cunne', lastName: 'Müller', gender: 'FEMALE', age: 34, unternehmend: true },
	{ firstName: 'Dietrich', lastName: 'Weber', gender: 'MALE', age: 29, unternehmend: false },
	{ firstName: 'Elsbeth', lastName: 'Becker', gender: 'FEMALE', age: 26, unternehmend: false },
	{ firstName: 'Frowin', lastName: 'Fischer', gender: 'MALE', age: 41, unternehmend: true },
	{ firstName: 'Gertrud', lastName: 'Schuster', gender: 'FEMALE', age: 19, unternehmend: false },
	{ firstName: 'Hinrik', lastName: 'Wagner', gender: 'MALE', age: 23, unternehmend: false }
] as const;

/**
 * **Drei der acht bringen Unternehmergeist mit** — festgelegt, nicht gewürfelt.
 *
 * Ob eine Stadt je einen Betrieb bekommt, hing bis Punkt 55 daran, ob `randomPersonality`
 * unter acht Menschen zufällig einen hervorbrachte, dessen Ehrgeiz und Fleiß über der
 * Schwelle liegen. Zwei Messläufe an derselben Welt: einmal zwei Unternehmungslustige und
 * drei gekaufte Grundstücke, einmal keiner und vierhundert Ticks Stillstand. Eine
 * Wirtschaft, die am Würfel hängt, ist keine.
 *
 * Das ist keine Bevorzugung der NPCs, sondern Weltaufbau — dieselbe Sorte Entscheidung
 * wie die acht Namen und ihre Berufe. Die übrigen Achsen bleiben gewürfelt: Wie gesellig,
 * mutig oder gierig einer ist, darf der Zufall sagen, denn davon hängt nicht ab, ob die
 * Stadt lebt.
 */
const GRUENDER_EHRGEIZ = 45;
const GRUENDER_FLEISS = 45;

/**
 * Was die Gründer mitbringen (Punkt 55).
 *
 * Bis hierher: nichts. Die Spalte hat den Standardwert null, und niemand hatte je etwas
 * anderes gesetzt — die Stadt begann mit acht mittellosen Menschen und einer
 * Tagelöhnerei, die drei Münzen bringt. Das genügt zum Leben und für nichts sonst.
 *
 * **Eine Spanne und keine feste Zahl.** Gleiche Taschen wären der langweiligere Anfang:
 * Handel entsteht aus Unterschieden, und wer mehr hat, kauft zuerst — die Reihenfolge, in
 * der die Stadt wächst, soll aus der Welt kommen und nicht aus einer Liste.
 *
 * **Knapp gehalten, und das aus Erfahrung.** Ein erster Versuch mit bis zu 240 Münzen
 * legte die Stadt still: Wer mehr besitzt, als seine Rücklage verlangt, hört auf zu
 * arbeiten — vierhundert Ticks lang kein einziger Arbeitseinsatz, die acht lebten von
 * ihrem Vermögen. Die Spanne reicht deshalb für ein Grundstück und etwas Anlauf; alles
 * Weitere muss erarbeitet werden.
 *
 * Dass es überhaupt nötig ist, ist die kleinere Hälfte der Antwort auf Punkt 55 — die
 * größere steht in `npc.logic.ts` beim Sparwillen. Geld allein zündet nur einmal.
 */
const STARTKAPITAL_MIN = 20;
const STARTKAPITAL_MAX = 90;

/** Grünau, die Stadt, mit der die Welt beginnt. */
export const GRUENAU: CityBlueprint = {
	name: 'Grünau',
	// Die Mitte der Karte: Die Welt beginnt hier.
	lage: { q: 0, r: 0 },
	gassen: GASSEN,
	umland: UMLAND,
	stadtgebaeude: STADTGEBAEUDE,
	bevoelkerung: BEVOELKERUNG,
	kasse: STADTKASSE_BEI_WELTBEGINN
};

/**
 * Der Weltaufbau — mit einem Würfel, den man festhalten kann (Punkt 54).
 *
 * **Warum der Parameter.** Zwei Größen werden hier gewürfelt: das Startkapital der Gründer
 * und ihre Anlagen. Beide entscheiden mit darüber, ob in den ersten Ticks jemand
 * unternimmt — und damit über den Ausgang von Tests, die genau das prüfen. Der Test
 * `selfSustainingEconomy` schlug bei 5.10 einmal fehl und lief danach zwanzigmal durch;
 * ein Test, der gelegentlich rot ist, ist auf Dauer schlimmer als keiner, weil man sich
 * angewöhnt, ihn noch einmal laufen zu lassen.
 *
 * Wer nichts übergibt, bekommt `Math.random` — der Betrieb würfelt wie bisher. Wer eine
 * feste Folge übergibt, bekommt jedes Mal dieselbe Welt.
 */
export async function seedWorld(roll: () => number = Math.random): Promise<boolean> {
	if (await World.findByPk(WORLD_ID)) {
		return false;
	}

	const jetzt = WORLD_STARTS_AT_TICK;
	await World.create({ id: WORLD_ID, currentTick: jetzt, lastTickAt: new Date() });

	await seedMap();
	await seedCity(GRUENAU, jetzt, roll);
	return true;
}

/**
 * **Die Landschaft anlegen** (0.12.0, Punkt 31) — einmal, für die ganze Welt, aus der festen
 * Saat der Karte. Städte setzen sich danach mit `seedCity` darauf.
 */
export async function seedMap(): Promise<void> {
	if ((await Tile.count()) > 0) return;
	const karte = generateLandscape();
	await Tile.bulkCreate(
		[...karte.entries()].map(([schluessel, terrain]) => {
			const [q, r] = schluessel.split(',').map(Number);
			return { id: tileId(q, r), q, r, terrain, RegionId: null };
		})
	);
}

/**
 * Einen Ort auf seine Kachel setzen. Die Art der Kachel folgt dem Ort — ein Wald liegt im
 * Wald, auch wenn die Landschaft dort Wiese gewürfelt hatte.
 *
 * **Eine besetzte Kachel ist ein Fehler**, kein Fall zum Ausweichen: Wer eine Stadt so nah an
 * eine andere legt, dass sich ihr Umland überschneidet, hat den Bauplan falsch geschrieben.
 * `seedCity` prüft das vorab; hier steht es noch einmal, falls jemand anders `besetze` ruft.
 */
async function besetze(lage: Hex, regionId: string, type: RegionType): Promise<void> {
	const id: string = tileId(lage.q, lage.r);
	const kachel = await Tile.findByPk(id);
	if (kachel?.dataValues.RegionId) {
		throw new Error(`Die Kachel ${hexKey(lage)} ist schon besetzt`);
	}
	if (kachel) {
		await kachel.update({ RegionId: regionId, terrain: TERRAIN_OF_REGION[type] });
	} else {
		await Tile.create({
			id,
			q: lage.q,
			r: lage.r,
			terrain: TERRAIN_OF_REGION[type],
			RegionId: regionId
		});
	}
}

/**
 * Eine Stadt samt Gassen, Stadtgebäuden, Umland und Gründern anlegen (0.11.10).
 *
 * **In genau der Reihenfolge, in der `seedWorld` es bis dahin tat** — und das ist
 * Absicht: Im Messlauf mit Saat zählen die Ids hoch, und jede andere Folge ergäbe eine
 * andere Welt. Der Umbau sollte Grünau nicht verändern, und der bitgleiche Messlauf belegt,
 * dass er es nicht tut.
 */
export async function seedCity(
	stadt: CityBlueprint,
	jetzt: number,
	roll: () => number = Math.random
): Promise<string> {
	// Erst prüfen, ob Platz ist — eine halb angelegte Stadt wäre schlimmer als keine.
	const lage = placeCity(stadt.lage, stadt.umland.length);
	for (const hex of [lage.stadt, ...lage.umland]) {
		const kachel = await Tile.findByPk(tileId(hex.q, hex.r));
		if (kachel?.dataValues.RegionId) {
			throw new Error(`Die Kachel ${hexKey(hex)} ist schon besetzt`);
		}
	}

	const stadtId = randomUUID();
	await Region.create({
		id: stadtId,
		name: stadt.name,
		type: 'CITY',
		treasury: stadt.kasse
	});

	for (const gasse of stadt.gassen) {
		for (let hausnummer = 1; hausnummer <= 4; hausnummer++) {
			await Plot.create({
				id: randomUUID(),
				address: `${gasse} ${hausnummer}`,
				type: 'BUILDING_LAND',
				RegionId: stadtId,
				TileId: tileId(lage.stadt.q, lage.stadt.r)
			});
		}
	}

	for (const bauwerk of stadt.stadtgebaeude) {
		// **Mit dem Ort**, sonst fände die zweite Stadt den Marktplatz der ersten: Die
		// Adressen „Am Markt 1" und Co. sind nur innerhalb einer Stadt eindeutig.
		const grundstück = await Plot.findOne({
			where: { address: bauwerk.adresse, RegionId: stadtId }
		});
		if (!grundstück) continue;
		// Das Grundstück gehört der Stadt, nicht niemandem: Es ist vergeben, nur eben an
		// die Allgemeinheit.
		await grundstück.update({ ownerType: 'CITY' });
		await Building.create({
			id: randomUUID(),
			name: bauwerk.name,
			optionId: bauwerk.optionId,
			// **Die Stadt ist nicht neu gebaut** (5.27). Sie steht schon, wenn die Welt
			// beginnt — mit Bauten, an denen die Jahre zu sehen sind. Das ist nicht bloß
			// stimmiger, sondern die Voraussetzung dafür, dass jemand überhaupt Lohnarbeit
			// findet: Seit die Tagelöhnerei in der Instandsetzung besteht (5.26), gäbe es in
			// einer Stadt aus lauter neuen Häusern nichts zu verdienen. Der Rundlauf hat
			// genau das gezeigt — ein neuer Spieler stand vor vier Bauten in voller Güte.
			condition: STADT_BEI_WELTBEGINN,
			lastConditionTick: jetzt,
			PlotId: grundstück.dataValues.id,
			ownerType: 'CITY'
		});
	}

	const umlandIds: string[] = [];
	for (const ort of stadt.umland) {
		const ortId = randomUUID();
		umlandIds.push(ortId);
		await Region.create({ id: ortId, name: ort.name, type: ort.type });

		// In beide Richtungen, damit ein Weg ohne ODER über zwei Spalten zu finden ist.
		await RegionLink.create({
			fromRegionId: stadtId,
			toRegionId: ortId,
			distanceInTicks: ort.distance
		});
		await RegionLink.create({
			fromRegionId: ortId,
			toRegionId: stadtId,
			distanceInTicks: ort.distance
		});

		for (let nummer = 1; nummer <= ort.flaechen; nummer++) {
			await Plot.create({
				id: randomUUID(),
				address: `${ort.name} ${nummer}`,
				type: 'RESOURCE',
				resourceType: ort.resource,
				RegionId: ortId,
				TileId: tileId(lage.umland[umlandIds.length - 1].q, lage.umland[umlandIds.length - 1].r),
				// Abbauflächen sind Gemeingut und werden verpachtet, nicht verkauft.
				ownerType: 'CITY'
			});
		}
	}

	// Auf die Karte (0.12.0). Verbraucht weder Würfel noch UUIDs — die Kacheln heißen nach
	// ihrer Lage —, also bleibt die Folge der Ids, wie sie war.
	await besetze(lage.stadt, stadtId, 'CITY');
	for (const [i, ort] of stadt.umland.entries()) {
		await besetze(lage.umland[i], umlandIds[i], ort.type);
	}

	for (const person of stadt.bevoelkerung) {
		// Ein Haus ohne Benutzer: eine Familie, die niemand spielt. Es gilt dieselbe
		// Mechanik wie für Spielerhäuser — Erbfolge, Erlöschen, Fehden.
		const hausId = randomUUID();
		await Dynasty.create({
			id: hausId,
			name: person.lastName,
			UserId: null,
			foundedAtTick: jetzt
		});

		const id = randomUUID();
		await Character.create({
			id,
			firstName: person.firstName,
			role: 'NPC',
			gender: person.gender,
			birthTick: jetzt - person.age * TICKS_PER_YEAR,
			lastTickProcessed: jetzt,
			satiety: SATIETY_MAX,
			lastNeedTick: jetzt,
			RegionId: stadtId,
			// Die Gründer sind hier geboren (0.11.11) — die Stadt steht seit hundert Jahren.
			BirthRegionId: stadtId,
			DynastyId: hausId,
			// Was einer mitbringt — gewürfelt, damit die Stadt ungleich anfängt.
			money: STARTKAPITAL_MIN + Math.floor(roll() * (STARTKAPITAL_MAX - STARTKAPITAL_MIN + 1)),
			// Die Anlagen gewürfelt — sie sind die erste Generation und haben niemanden,
			// von dem sie etwas erben könnten. Ehrgeiz und Fleiß der drei Gründer stehen
			// allerdings fest: Ob die Stadt je einen Betrieb bekommt, darf nicht am Würfel
			// hängen.
			...randomPersonality(roll),
			...(person.unternehmend ? { ambition: GRUENDER_EHRGEIZ, diligence: GRUENDER_FLEISS } : {})
		});
		// **Proviant für die Gründerzeit** (5.103, Punkt 85). Bis die erste Bäckerei steht,
		// vergehen Hunderte Ticks; ohne Kornspeicher verhungerte die Gründergeneration davor.
		await Inventory.create({ CharacterId: id, itemId: 'BREAD', quantity: FOUNDER_PROVISIONS });
	}

	return stadtId;
}

/** Die Stadt, in der neue Spieler beginnen. */
export async function findStartRegionId(): Promise<string> {
	// **Die älteste Stadt**, nicht irgendeine (0.11.10): Ohne Reihenfolge entschiede bei
	// zwei Städten die Datenbank. Wo neue Spieler anfangen, ist eine eigene Frage (Punkt 49);
	// bis sie entschieden ist, ist es die Stadt, mit der die Welt begann.
	const stadt = await Region.findOne({ where: { type: 'CITY' }, order: [['createdAt', 'ASC']] });
	if (!stadt) {
		throw new Error('Keine Stadt in der Welt — der Weltaufbau ist nicht gelaufen.');
	}
	return stadt.dataValues.id;
}

/**
 * Alle Städte der Welt, die älteste zuerst (0.11.10).
 *
 * Die feste Reihenfolge ist für den Takt wichtig: Er geht die Städte nacheinander durch, und
 * ein Würfel für den ganzen Takt hieße sonst, dass dieselbe Saat je nach Datenbank eine
 * andere Welt ergäbe.
 */
export async function findCityIds(): Promise<string[]> {
	const staedte = await Region.findAll({
		where: { type: 'CITY' },
		order: [
			['createdAt', 'ASC'],
			['id', 'ASC']
		],
		attributes: ['id']
	});
	return staedte.map((stadt) => stadt.dataValues.id);
}
