import type { EventKind } from '$lib/game/chronicle.logic';
import { LAW_RULES, type LawKind } from '$lib/game/law.logic';
import { OFFICE_NAMES, type Office } from '$lib/game/election.logic';
import { SKILL_NAMES, type SkillType } from '$lib/game/skill.logic';
import { getItemTemplate } from '$lib/model/itemTemplate';

/**
 * Die Sätze zur Chronik.
 *
 * Getrennt von der Ablage: Dort steht eine Zeile aus Kennungen, hier entsteht der Satz.
 * Dieselbe Trennung wie bei `actionMessage.ts` und aus demselben Grund — sonst fröre jeder
 * Eintrag seine damalige Formulierung ein, und ein umbenannter Charakter hieße in der
 * Chronik für immer anders.
 */

export interface ChronicleLine {
	kind: EventKind;
	subject?: { id?: string; name: string };
	object?: { id?: string; name: string };
	building?: { id?: string; name: string };
	dynasty?: { name: string };
	value: number | null;
	detail: string | null;
}

/**
 * Die Stellen im Satz, an denen jemand oder etwas genannt wird.
 *
 * Der Satz wird einmal gebaut — mit Platzhaltern statt Namen. Wer ihn als Text braucht,
 * bekommt die Namen eingesetzt; wer ihn anzeigen will, bekommt ihn in Stücken und kann
 * die Genannten verlinken. Zwei Fassungen desselben Satzes nebeneinander zu pflegen wäre
 * die Alternative gewesen, und sie liefen auseinander, sobald jemand eine Formulierung
 * ändert.
 *
 * Als Platzhalter dienen Zeichen aus dem **privaten Bereich** von Unicode (`U+E000` ff.).
 * Sie haben keine festgelegte Bedeutung und kommen deshalb in keinem Namen vor. Hier
 * standen zuerst Steuerzeichen — die tun dasselbe, aber ESLint verbietet sie in regulären
 * Ausdrücken zu Recht (`no-control-regex`): Dort ist ein unsichtbares Zeichen fast immer
 * ein Versehen. Für den privaten Bereich gilt der Einwand nicht, er ist für genau solche
 * Zwecke gedacht.
 */
const PLATZ = { subject: '\uE000', object: '\uE001', building: '\uE002' } as const;

/** Ein Stück eines Chroniksatzes: entweder Text oder jemand, den man aufsuchen kann. */
export type ChroniclePart =
	| { text: string }
	| { name: string; target: 'character' | 'building'; id?: string };

/** Was in der Chronik steht — als ganzer Satz. */
export function chronicleMessage(entry: ChronicleLine): string {
	return satz(entry)
		.split(/([\uE000\uE001\uE002])/)
		.map((stueck) => {
			if (stueck === PLATZ.subject) return entry.subject?.name ?? 'Jemand';
			if (stueck === PLATZ.object) return entry.object?.name ?? 'jemanden';
			if (stueck === PLATZ.building) return entry.building?.name ?? 'ein Gebäude';
			return stueck;
		})
		.join('');
}

/**
 * Derselbe Satz, aber in Stücken — damit die Anzeige die Genannten verlinken kann.
 *
 * Leere Stücke fallen weg: Steht ein Platzhalter am Satzanfang, liefert `split` davor
 * eine leere Zeichenkette, und die als eigenes Stück auszugeben wäre nur Ballast.
 */
export function chronicleParts(entry: ChronicleLine): ChroniclePart[] {
	return satz(entry)
		.split(/([\uE000\uE001\uE002])/)
		.filter((stueck) => stueck !== '')
		.map((stueck): ChroniclePart => {
			if (stueck === PLATZ.subject) {
				return {
					name: entry.subject?.name ?? 'Jemand',
					target: 'character',
					id: entry.subject?.id
				};
			}
			if (stueck === PLATZ.object) {
				return {
					name: entry.object?.name ?? 'jemanden',
					target: 'character',
					id: entry.object?.id
				};
			}
			if (stueck === PLATZ.building) {
				return {
					name: entry.building?.name ?? 'ein Gebäude',
					target: 'building',
					id: entry.building?.id
				};
			}
			return { text: stueck };
		});
}

function satz(entry: ChronicleLine): string {
	const wer: string = PLATZ.subject;
	const wen: string = PLATZ.object;
	const haus: string = PLATZ.building;

	switch (entry.kind) {
		case 'BIRTH':
			return entry.object
				? `${wer} ist zur Welt gekommen, Kind von ${wen}.`
				: `${wer} ist zur Welt gekommen.`;
		case 'MARRIAGE':
			return `${wer} und ${wen} haben geheiratet.`;
		case 'DEATH':
			return entry.value === null
				? `${wer} ist gestorben.`
				: `${wer} ist mit ${entry.value} Jahren gestorben.`;
		case 'INHERITANCE':
			return `${wen} hat ${wer} beerbt.`;
		case 'DYNASTY_EXTINCT':
			return `Das Haus ${entry.dynasty?.name ?? 'eines Verstorbenen'} ist erloschen.`;
		case 'ELECTION_OPENED':
			return `Eine Wahl zum ${amt(entry.detail)} ist ausgerufen.`;
		case 'ELECTION_CLOSED':
			return entry.subject
				? `${wer} ist zum ${amt(entry.detail)} gewählt — mit ${entry.value ?? 0} Stimmen.`
				: `Die Wahl zum ${amt(entry.detail)} ging ohne Ergebnis aus.`;
		case 'LAW_ENACTED':
			return `${wer} hat ${gesetz(entry.detail)} auf ${entry.value ?? 0} gesetzt.`;
		case 'BUILDING_BUILT':
			return `${haus} wurde errichtet${entry.subject ? ` — von ${wer}` : ''}.`;
		case 'BUILDING_RENOVATED':
			// **Der Wert sind Zustandspunkte, keine Münzen** (0.11.9). Seit 5.78 kostet eine
			// Renovierung kein Geld mehr, sondern Arbeit; der Satz sprach trotzdem weiter von
			// Münzen und nannte dabei die Punkte. „Herrichten lassen" stimmte auch nicht mehr:
			// Wer renoviert, legt selbst Hand an.
			return `${wer} hat ${haus} ausgebessert.`;
		case 'BUILDING_RUINED':
			// **Der Name aus der Zeile, nicht aus dem Gebäude** (5.85): Das ist zu diesem
			// Zeitpunkt gelöscht, und die Auflösung ergab „jemand".
			return `${entry.detail ?? haus} ist zur Ruine verfallen.`;
		case 'JOB_TAKEN':
			return `${wer} hat eine Stelle in ${haus} angetreten.`;
		case 'JOB_ENDED':
			// Wer geht, ist eine andere Geschichte als wer gehen muss — und wessen Betrieb
			// unter ihm verschwand, eine dritte. Ältere Einträge haben kein `detail`; für
			// die bleibt der Satz, der vorher für alle galt.
			if (entry.detail === 'DISMISSED') return `${wer} wurde aus ${haus} entlassen.`;
			if (entry.detail === 'QUIT') return `${wer} hat die Stelle in ${haus} gekündigt.`;
			if (entry.detail === 'DEATH') return `${wer} ist gestorben, die Stelle in ${haus} ist frei.`;
			return `${wer} arbeitet nicht mehr in ${haus}.`;
		case 'GUARDIAN_TAKEN':
			return `${wen} hat ${wer} bei sich aufgenommen.`;
		case 'ORPHAN_ADMITTED':
			return `${wer} ist ins Waisenhaus gekommen.`;
		case 'RAID':
			// Was geraubt wurde, sagt `detail`: eine Ware, „Münzen" oder die Stadtkasse.
			if (entry.detail === 'TREASURY') {
				return `Räuber haben die Stadtkasse geplündert — ${entry.value ?? 0} Münzen.`;
			}
			if (entry.building) {
				return `In ${haus} wurde eingebrochen: ${entry.value ?? 0} ${beute(entry.detail)}.`;
			}
			return `${wer} wurde überfallen und um ${entry.value ?? 0} ${beute(entry.detail)} gebracht.`;
		case 'FIRE':
			return `In ${haus} hat es gebrannt — der Zustand fiel um ${entry.value ?? 0}.`;
		case 'LAND_DEVELOPED':
			return `${wer} hat ${entry.value ?? 0} neue Grundstücke ausweisen lassen.`;
		case 'LAND_SURVEYED':
			// `detail` trägt die Lage — ein Grundstück hat keinen Namen, nur eine Adresse.
			return entry.detail
				? `${wer} hat ${entry.detail} fertig erschlossen — die Fläche kommt unter den Hammer.`
				: `${wer} hat ein Grundstück fertig erschlossen.`;
		case 'UMLAND_DEVELOPED':
			return `${wer} lässt vor der Stadt neues Umland erschließen: ${entry.detail ?? 'ein Stück Land'}.`;
		case 'UMLAND_SURVEYED':
			return `${wer} hat ${entry.detail ?? 'eine Fläche im Umland'} fertig erschlossen — sie steht zur Pacht.`;
		case 'AUCTION_WON':
			return `${wer} hat ein Grundstück ersteigert — für ${entry.value ?? 0} Münzen.`;
		case 'MOVED_IN':
			return `${wer} wohnt jetzt in ${haus}.`;
		case 'ARRIVED':
			// **Das Handwerk gehört in den Satz.** Es ist der Grund, warum diese Ankunft für
			// die Stadt etwas bedeutet: Wer einen Bäcker kommen sieht, weiß, dass es bald
			// Brot geben könnte. `detail` trägt die Fertigkeit als Kennung; den Namen dazu
			// weiß `SKILL_NAMES`.
			return entry.detail
				? `${wer} ist in der Stadt angekommen und bringt ein Handwerk mit: ${fach(entry.detail)}.`
				: `${wer} ist in der Stadt angekommen.`;
		case 'VILLAGE_FOUNDED':
			// `detail` trägt den Namen des Dorfes — in der Chronik der alten Stadt steht sonst
			// nur, dass jemand gegangen ist.
			return `${wer} hat das Dorf ${entry.detail ?? 'unbekannt'} gegründet.`;
		case 'PLOT_GIVEN_UP':
			return `${wer} hat das Grundstück ${entry.detail ?? 'unbekannt'} aufgegeben.`;
		case 'PLOT_BOUGHT':
			// `detail` trägt die Lage: Ein Grundstück hat keinen Namen, nur eine Adresse, und
			// die steht in der Plot-Zeile und nicht am Gebäude.
			return entry.value
				? `${wer} hat ${entry.detail ?? 'ein Grundstück'} gekauft — für ${entry.value} Münzen.`
				: `${wer} hat ${entry.detail ?? 'ein Grundstück'} gekauft.`;
		case 'SCHOOL_ATTENDED':
			// Über den Lehrer und nicht über das Haus: „in Schule" bräuchte einen Artikel,
			// und der hinge am Namen, den der Bürgermeister vergeben hat.
			return `${wer} hat bei ${wen} ${fach(entry.detail)} gelernt.`;
	}
}

function amt(detail: string | null): string {
	if (detail && detail in OFFICE_NAMES) return OFFICE_NAMES[detail as Office];
	return 'Amt';
}

function gesetz(detail: string | null): string {
	if (detail && detail in LAW_RULES) return LAW_RULES[detail as LawKind].name;
	return 'ein Gesetz';
}

/** Was erbeutet wurde — Münzen oder eine Ware aus dem Katalog. */
function beute(detail: string | null): string {
	if (!detail || detail === 'MONEY') return 'Münzen';
	return getItemTemplate(detail)?.name ?? 'Waren';
}

function fach(detail: string | null): string {
	if (detail && detail in SKILL_NAMES) return SKILL_NAMES[detail as SkillType];
	return 'etwas';
}
