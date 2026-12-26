import { inventoryCapacity } from '$lib/game/inventory.logic';
import {
	chooseWorkshop,
	inputPurchase,
	SCARCE_BELOW,
	type WorkshopOption,
	chooseSecondWorkshop,
	SECOND_WORKSHOP_BELOW,
	type SecondWorkshopOption
} from '$lib/game/workshop.logic';
import { landReserve } from '$lib/game/law.logic';
import { seededRoll } from '$lib/game/testRoll';
import { garmentIntact } from '$lib/game/attire.logic';
import { CAMPAIGN_TICKS, isSettled, npcChoice } from '$lib/game/election.logic';
import * as householdService from '$lib/server/service/householdService';
import * as worldService from '$lib/server/service/worldService';
import { Op } from 'sequelize';
import { Region } from '$lib/db/model/region';
import { levelOf, upgradePrice } from '$lib/model/buildingTemplate';
import { Building } from '$lib/db/model/building';
import type { Building as Haus } from '$lib/model/building';
import { Character } from '$lib/db/model/character';
import { Inventory } from '$lib/db/model/inventory';
import { Plot } from '$lib/db/model/plot';
import { ShopOffer } from '$lib/db/model/shop';
import {
	decideCaretakerAction,
	decideNpcActionWithStage,
	desiredReserve,
	eatingThreshold,
	savingsGoal,
	stateFlags,
	type Stufe,
	type IdleReason,
	idleDetail,
	idleReason,
	isUnattended,
	type NpcAction,
	type NpcState,
	REPAIR_BELOW,
	BREAD_RESERVE,
	isEnterprising,
	roomForGoods
} from '$lib/game/npc.logic';
import { getItemTemplate } from '$lib/model/itemTemplate';
import type { BuildingTemplate } from '$lib/model/buildingTemplate';
import * as supplyService from '$lib/server/service/supplyService';
import {
	CONDITION_MAX,
	isUnderConstruction,
	type MaterialNeed,
	materialFor,
	producesBuildingMaterial,
	renovationMaterial,
	RENOVATION_PER_ACTION,
	upgradeMaterial,
	residentsAt
} from '$lib/game/building.logic';
import { PLOT_PRICE, TAGELOHN, granaryPrice } from '$lib/game/economy';
import { LEASE_FEE } from '$lib/server/service/productionService';
import {
	AGE_OF_MAJORITY,
	AGE_OF_WORK,
	ageInYears,
	isOfWorkingAge,
	buildingCostFactor,
	MAX_ACTION_POINTS,
	type Season,
	seasonOf,
	yearsToTicks
} from '$lib/game/time';
import * as buildingActionService from '$lib/server/service/buildingActionService';
import * as buildingService from '$lib/server/service/buildingService';
import * as characterService from '$lib/server/service/characterService';
import * as familyService from '$lib/server/service/familyService';
import * as plotService from '$lib/server/service/plotService';
import * as productionService from '$lib/server/service/productionService';
import * as needService from '$lib/server/service/needService';
import * as relationshipService from '$lib/server/service/relationshipService';
import * as tradeService from '$lib/server/service/tradeService';
import * as electionService from '$lib/server/service/electionService';
import * as employmentService from '$lib/server/service/employmentService';
import * as lawService from '$lib/server/service/lawService';
import * as skillService from '$lib/server/service/skillService';
import type { SkillType } from '$lib/game/skill.logic';
import { repairWage } from '$lib/game/buildingAction.logic';
import * as auctionService from '$lib/server/service/auctionService';
import { canCarryNewHand, isWorthTaking } from '$lib/game/employment.logic';

/**
 * NPCs handeln.
 *
 * **Sie kommen so oft zum Zug wie Spielercharaktere** — dasselbe Aktionsbudget, dieselben
 * Kosten, dieselben Regeln. Deshalb braucht es hier keine eigene Taktung: Wer nichts mehr
 * hat, tut nichts mehr, und ein Punkt je Tick ist die natürliche Bremse. Ein zweiter Satz
 * Regeln für die Simulation würde von dem der Spieler abdriften, und dann wüsste niemand
 * mehr, ob eine Beobachtung an der Welt liegt oder an zwei verschiedenen Rechnungen.
 *
 * Der Durchlauf ist die teuerste Schleife im Spiel — eine Entscheidung je NPC und
 * Herzschlag. Bei einer Stadt ist das nichts; bei zehn Städten mit tausend Einwohnern
 * gehört er gestaffelt oder auf einen eigenen Prozess. Der Punkt, an dem es weh tut,
 * liegt bei einigen tausend Einwohnern, und bis dahin ist die Einfachheit mehr wert.
 */

/**
 * Wie viele Mahlzeiten einer zurückbehält, bevor er Essbares anbietet.
 *
 * Fünf Laibe — dieselbe Menge, die er bei `BUY_FOOD` auf einmal kauft, und knapp eine
 * Woche Vorrat. Wer weniger behielte, verkaufte sich in den Hunger; wer mehr behielte,
 * hielte den Markt leer, an dem die anderen essen wollen.
 */
const EIGENER_VORRAT = BREAD_RESERVE;

/**
 * Was ein Durchlauf bewirkt hat — fürs Log, die Tests und vor allem fürs **Messen**.
 *
 * **`byAction` allein hat wiederholt in die Irre geführt.** Es zählt gewählte Handlungen,
 * nicht gelungene: `BUY_PLOT: 466` in einem Messlauf waren 466 Versuche und fünf Käufe —
 * aufgefallen ist das nur, weil die Zahl absurd aussah. Und `IDLE`, die häufigste
 * Handlung überhaupt, sagte gar nichts.
 *
 * Deshalb zwei weitere Zählungen: **woran Handlungen scheitern** und **warum jemand nichts
 * tut**. Beides bleibt im Speicher und wird nirgends gespeichert — die Schleife ist
 * ohnehin die teuerste des Spiels (Punkt 67), und ein Diagnoseschreiben je Entscheidung
 * machte sie unbrauchbar.
 */
export interface NpcTick {
	acted: number;
	byAction: Partial<Record<NpcAction, number>>;
	/** Was schiefging, je Handlung und Grund — `WORK/EMPLOYER_BROKE` etwa. */
	byFailure: Record<string, number>;
	/** Warum die Untätigen untätig waren. */
	byIdleReason: Partial<Record<IdleReason, number>>;
	/**
	 * **Und woran genau** (0.8.3): `GOAL_UNREACHABLE: Werkstatt Mühle: BLOCK nicht am Markt`.
	 * Der Grund allein sagte, dass etwas hängt, aber nicht was.
	 */
	byIdleDetail: Record<string, number>;
	/**
	 * **Was jede Handlungsart an Geld bewegt** (0.8.3, Punkt 101): eingenommen und ausgegeben,
	 * gemessen um die eigene Handlung herum. Was einer als Verkäufer bei der Handlung eines
	 * anderen einnimmt, steht bei dessen Kauf als Ausgabe, nicht hier als Einnahme.
	 */
	byMoney: Record<string, { ein: number; aus: number }>;
	/** **Wer Geld bräuchte und was er dafür verpfänden könnte** (0.8.6). */
	byCredit: Record<string, KreditBedarf>;
}

/**
 * Der Grundsteuersatz, einmal je Tick und Stadt (Punkt 67): Die Lage jedes Einwohners fragt
 * danach, und innerhalb eines Ticks ändert er sich nur durch eine Amtshandlung, die erst
 * nach den Einwohnern kommt.
 */
const satzJeTick = new Map<string, number>();
async function grundsteuersatz(regionId: string, tick: number): Promise<number> {
	const schluessel = `${regionId}@${tick}`;
	const bekannt = satzJeTick.get(schluessel);
	if (bekannt !== undefined) return bekannt;
	const satz: number = await lawService.rate(regionId, 'PROPERTY_TAX');
	satzJeTick.clear();
	satzJeTick.set(schluessel, satz);
	return satz;
}

/** Fisher-Yates mit dem Würfel aus `testRoll`, geseedet aus der Tickzahl. */
function mischen<T>(liste: T[], tick: number): T[] {
	const wuerfel = seededRoll(tick);
	const ergebnis: T[] = [...liste];
	for (let i = ergebnis.length - 1; i > 0; i--) {
		const j: number = Math.floor(wuerfel() * (i + 1));
		[ergebnis[i], ergebnis[j]] = [ergebnis[j], ergebnis[i]];
	}
	return ergebnis;
}

export async function actForNpcs(
	tick: number,
	/**
	 * Was für einen Einzelnen geschieht.
	 *
	 * **Kommt als Parameter herein, damit ein Test einen Stolpernden erzwingen kann** —
	 * dieselbe Bauart wie beim Würfel in `reapTheDead`. Über die Datenbank geht es nicht:
	 * `NOT NULL` und die Fremdschlüssel lassen einen kaputten Charakter gar nicht erst
	 * entstehen. Im Betrieb steht hier immer `ausfuehren`.
	 */
	schritt: (
		characterId: string,
		tick: number,
		unattended?: boolean
	) => Promise<Ausgang> = ausfuehren
): Promise<NpcTick> {
	// **Gemischt, und zwar je Tick anders** (0.8.0, Punkt 88). Die Datenbank liefert eine
	// stabile Folge, und wer vorn stand, bekam Tick für Tick das billigste Brot, den einen
	// Auftrag und das letzte Grundstück. Gemischt wird aus der Tickzahl, damit derselbe Lauf
	// dasselbe Ergebnis gibt (Punkt 54).
	//
	// **Nicht nach `id` sortieren** (0.8.4). Mit 0.8.1 stand hier `order: [['id', 'ASC']]`,
	// damit die Ausgangsfolge nicht an der Datenbank hängt. Die Ids sind aber `randomUUID()`:
	// Die Folge hätte am Zufall gehangen statt an der Saat. Die Datenbank liefert ohnehin
	// stabil (SQLite in Einfügereihenfolge, InnoDB nach Primärschlüssel), und im Messlauf
	// zählen die Ids seither hoch (`measureRun.spec`).
	const npcs = mischen(await Character.findAll({ where: { deathTick: null, role: 'NPC' } }), tick);

	const gezaehlt: Partial<Record<NpcAction, number>> = {};
	const gescheitert: Record<string, number> = {};
	const gruende: Partial<Record<IdleReason, number>> = {};
	const einzelheiten: Record<string, number> = {};
	const geld: Record<string, { ein: number; aus: number }> = {};
	const kredit: Record<string, KreditBedarf> = {};
	let gehandelt = 0;

	const buchen = (ergebnis: Ausgang, wer: string): void => {
		if (ergebnis.credit) {
			const { art, luecke, pfandwert } = ergebnis.credit;
			const posten = (kredit[art] ??= {
				faelle: 0,
				mitPfand: 0,
				luecke: 0,
				lueckeMitPfand: 0,
				koepfe: []
			});
			posten.faelle++;
			posten.luecke += luecke;
			if (pfandwert >= luecke * PFAND_DECKUNG) {
				posten.mitPfand++;
				posten.lueckeMitPfand += luecke;
			}
			if (!posten.koepfe.includes(wer)) posten.koepfe.push(wer);
		}
		gezaehlt[ergebnis.action] = (gezaehlt[ergebnis.action] ?? 0) + 1;
		if (ergebnis.action !== 'IDLE') gehandelt++;
		if (ergebnis.failure) {
			const schluessel = `${ergebnis.action}/${ergebnis.failure}`;
			gescheitert[schluessel] = (gescheitert[schluessel] ?? 0) + 1;
		}
		if (ergebnis.idleReason) {
			gruende[ergebnis.idleReason] = (gruende[ergebnis.idleReason] ?? 0) + 1;
			const schluessel = `${ergebnis.idleReason}: ${ergebnis.idleDetail ?? 'unbekannt'}`;
			einzelheiten[schluessel] = (einzelheiten[schluessel] ?? 0) + 1;
		}
		if (ergebnis.moneyDelta) {
			const posten = (geld[ergebnis.action] ??= { ein: 0, aus: 0 });
			if (ergebnis.moneyDelta > 0) posten.ein += ergebnis.moneyDelta;
			else posten.aus -= ergebnis.moneyDelta;
		}
		if (ergebnis.moneyBetween) {
			const posten = (geld[ZWISCHEN_DEN_ZUEGEN] ??= { ein: 0, aus: 0 });
			if (ergebnis.moneyBetween > 0) posten.ein += ergebnis.moneyBetween;
			else posten.aus -= ergebnis.moneyBetween;
		}
	};

	for (const npc of npcs) {
		const ergebnis = await einzeln(schritt, npc.dataValues.id, tick);
		if (ergebnis) buchen(ergebnis, npc.dataValues.id);
		else gescheitert[AUSNAHME] = (gescheitert[AUSNAHME] ?? 0) + 1;
	}

	// **Und die Charaktere, die gerade niemand spielt** (5.5). Sie laufen durch dieselbe
	// Schleife, nur mit engeren Befugnissen — ein zweiter Durchlauf mit eigener Taktung
	// wäre dieselbe Arbeit an zwei Stellen.
	const verwaist = await Character.findAll({
		where: { deathTick: null, role: 'PLAYER' }
	});

	for (const charakter of verwaist) {
		if (!isUnattended(charakter.dataValues.lastSeenTick, tick)) continue;
		const ergebnis = await einzeln(schritt, charakter.dataValues.id, tick, true);
		if (ergebnis) buchen(ergebnis, charakter.dataValues.id);
		else gescheitert[AUSNAHME] = (gescheitert[AUSNAHME] ?? 0) + 1;
	}

	return {
		acted: gehandelt,
		byAction: gezaehlt,
		byFailure: gescheitert,
		byIdleReason: gruende,
		byIdleDetail: einzelheiten,
		byMoney: geld,
		byCredit: kredit
	};
}

/**
 * **Ein Stolpernder reißt nicht die Stunde mit** (5.73, Punkt 91).
 *
 * Bis hierher lief die Schleife ungeschützt, und die Ausnahme eines einzelnen Einwohners
 * lief bis in das `try` von `schlagen()`. Damit fiel nicht ein Einwohner aus, sondern
 * **alles, was danach steht**: die übrigen Einwohner, der Zuzug, die Wahl, die
 * Amtshandlungen, die Versteigerungen, die Grundsteuer, der Sold, das Unglück und das
 * Sterben. Im Log stand eine Zeile.
 *
 * Und es wäre nicht ein verlorener Tick geblieben: Die Zugreihenfolge ist in jedem Tick
 * dieselbe (Punkt 88), also trifft es reproduzierbar dieselben Leute — dieselbe Stunde
 * ginge Stunde um Stunde verloren, bis jemand die Daten repariert.
 *
 * **Verschluckt wird nichts.** Der Fehlschlag wird gebucht, damit er in der Statistik
 * auftaucht, *und* mit der Kennung des Betroffenen protokolliert: Ein stillschweigend
 * gefangener Fehler wäre schlimmer als der Absturz, weil ihn niemand fände.
 *
 * **Und er wird nicht als `IDLE` gebucht.** Das läge nahe, verletzte aber die Zusicherung,
 * dass zu jedem Müßiggang ein Grund gehört (`byIdleReason`, geprüft in `measure.spec.ts`)
 * — und die Gründe dort sind Entscheidungen über ein Leben, kein Unfall im Code. Ein
 * Abgestürzter hat nichts gewählt, also steht er in keiner Handlungszählung; er steht
 * allein unter `byFailure`, wo der Ticker ohnehin warnt.
 */
export const AUSNAHME = 'UNKNOWN/EXCEPTION';

/** Der Posten für alles, was einem ohne eigenen Zug zufließt oder abgeht (0.8.3). */
export const ZWISCHEN_DEN_ZUEGEN = 'zwischen den Zügen';

async function einzeln(
	schritt: (characterId: string, tick: number, unattended?: boolean) => Promise<Ausgang>,
	characterId: string,
	tick: number,
	unattended = false
): Promise<Ausgang | undefined> {
	try {
		return await schritt(characterId, tick, unattended);
	} catch (fehler) {
		console.error(`Einwohner ${characterId} ist im Tick ${tick} gescheitert:`, fehler);
		return undefined;
	}
}

/** Was eine einzelne Entscheidung ergeben hat. */
export interface Ausgang {
	action: NpcAction;
	/** Der Grund, an dem die Handlung scheiterte — nichts heißt: sie ging durch. */
	failure?: string;
	idleReason?: IdleReason;
	idleDetail?: string;
	/** Wie sich sein Geld durch die eigene Handlung verändert hat (0.8.3). */
	moneyDelta?: number;
	/** Wie es sich seit seinem letzten Zug verändert hat, ohne eigenes Zutun (0.8.3). */
	moneyBetween?: number;
	/** Wofür ihm Geld fehlt und was er als Pfand hätte (0.8.6) — siehe `KreditBedarf`. */
	credit?: { art: string; luecke: number; pfandwert: number };
}

/**
 * **Wie viel ein Pfand decken muss** (0.8.6). Eine Leihstube verlangt mehr Sicherheit, als
 * sie verleiht — der Messzähler fragt deshalb, ob der Pfandwert die Lücke anderthalbfach
 * deckt. Gesetzt für die Messung, nicht für ein Spiel, das es noch nicht gibt.
 */
export const PFAND_DECKUNG = 1.5;

/**
 * **Der Kreditbedarf** (0.8.6, Punkt 43), je Vorhaben summiert.
 *
 * Gezählt wird, ehe es eine Leihstube gibt, ob sie Kunden hätte: wer auf ein bezifferbares
 * Ziel spart und es mit dem Geld über seiner Rücklage nicht erreicht, und wessen
 * Arbeitgeber den Lohn nicht zahlen konnte. Jeweils mit der Lücke und dem, was sich pfänden
 * ließe — ohne Pfand gibt es keinen Kredit.
 */
export interface KreditBedarf {
	/** Wie oft (Einwohner × Tick) jemand an dieser Stelle aufs Geld wartete. */
	faelle: number;
	/** Davon mit einem Pfand, das die Lücke anderthalbfach deckt. */
	mitPfand: number;
	/** Summe der Lücken über alle Fälle. */
	luecke: number;
	/** Summe der Lücken, die gedeckt wären. */
	lueckeMitPfand: number;
	/** Wer (Ids) — für die Zahl der Köpfe über einen ganzen Lauf. */
	koepfe: string[];
}

/**
 * Sein Geld nach dem letzten eigenen Zug — die Grundlage für „zwischen den Zügen“.
 *
 * Im Speicher wie das Kassenbuch: Nach einem Neustart fehlt der erste Vergleich, und das ist
 * richtig so, denn was in der Zwischenzeit geschah, weiß niemand.
 */
const geldNachLetztemZug = new Map<string, number>();

/**
 * Einen Charakter entscheiden und handeln lassen.
 *
 * `verwaltet` schaltet auf die engeren Befugnisse um: Ein Spielercharakter, den gerade
 * niemand führt, wird erhalten und nicht gelenkt.
 *
 * **Ausgeführt wird sie über `actForNpcs`**, das den Schritt als Parameter nimmt; nach
 * außen sichtbar ist sie nur, damit ein Test einen einzelnen Einwohner stolpern lassen
 * kann, ohne den übrigen ihr Verhalten zu nehmen (Punkt 91).
 */
export async function ausfuehren(
	npcId: string,
	tick: number,
	verwaltet: boolean = false
): Promise<Ausgang> {
	const lage = await lageAufnehmen(npcId, tick);
	// Kein Charakter mehr da (tot, gelöscht) — kein Grund, das als Müßiggang zu deuten.
	if (!lage) return { action: 'IDLE' };

	const { action: handlung, stage } = verwaltet
		? { action: decideCaretakerAction(lage.state), stage: 'verwaltet' as const }
		: decideNpcActionWithStage(lage.state);

	const ergebnis: Ausgang = await handelnd(handlung, npcId, tick, lage, verwaltet);
	// **Eine Abfrage mehr je Einwohner und Tick** (0.8.3, Punkt 101), bewusst: Wohin das Geld
	// der Bürger geht, war bis hierher die größte Lücke im Bild der Wirtschaft.
	const nachher = await Character.findByPk(npcId, { attributes: ['money'] });
	const geldNachher: number = nachher?.dataValues.money ?? lage.money;
	const bewegt: number = geldNachher - lage.money;
	if (bewegt !== 0) ergebnis.moneyDelta = bewegt;
	// **Und was zwischen zwei eigenen Zügen geschah** (0.8.3): Verkäufe an andere, Lohn, den er
	// als Arbeitgeber zahlte, Steuer, Sold, Erbe. Ohne diese Zeile sah man nur die Käufer,
	// nie die Verkäufer, und das Geld schien zu verschwinden.
	const vorher: number | undefined = geldNachLetztemZug.get(npcId);
	if (vorher !== undefined && lage.money !== vorher) ergebnis.moneyBetween = lage.money - vorher;
	geldNachLetztemZug.set(npcId, geldNachher);
	ergebnis.credit = await kreditbedarf(lage, ergebnis, tick);

	// **Der Protokollant** (5.88, Punkt 111). Er steht hier und nicht in `actForNpcs`,
	// weil hier alles beisammen ist: der Zustand, aus dem entschieden wurde, die Stufe,
	// die geliefert hat, und was daraus geworden ist. Im Betrieb ist er nicht gesetzt und
	// kostet dann einen `undefined`-Vergleich je NPC und Tick.
	protokollant?.({
		npcId,
		tick,
		name: lage.name,
		action: ergebnis.action,
		stage,
		failure: ergebnis.failure,
		idleReason: ergebnis.idleReason,
		flags: stateFlags(lage.state),
		money: lage.money
	});

	return ergebnis;
}

/**
 * Wer bei jeder Entscheidung zusieht — und warum das keine Debug-Ausgabe ist.
 *
 * **Der Messlauf konnte bis 5.88 sagen, was geschah, aber nicht, warum es nicht geschah.**
 * `byAction` zählt, was getan wurde, `byFailure`, woran ein Versuch scheiterte — aber die
 * häufigste Handlung der Welt ist `IDLE`, und über sie sagte nur `idleReason` etwas, eine
 * Diagnose, die die Hierarchie nachbildet und deshalb von ihr abweichen kann. Beim Mann,
 * der mit vollen Aktionspunkten verhungerte, hat das drei Erklärungsversuche gekostet und
 * keine Antwort gebracht.
 *
 * Deshalb meldet der Protokollant **Tatsachen statt Deutungen**: die Stufe, die
 * entschieden hat, und die rohen Schalter des Zustands. Wer ihn setzt, ist der Messlauf;
 * im Betrieb bleibt er leer, denn ein Protokoll über jeden NPC und jeden Tick wäre dort
 * eine Datei, die niemand liest, und eine Zeile Arbeit, die niemand braucht.
 */
export interface Protokolleintrag {
	npcId: string;
	tick: number;
	name: string;
	action: NpcAction;
	stage: Stufe | 'verwaltet';
	failure?: string;
	idleReason?: IdleReason;
	flags: string[];
	money: number;
}

let protokollant: ((eintrag: Protokolleintrag) => void) | undefined;

/** Zusehen lassen — ohne Argument aufgerufen, hört das Zusehen wieder auf. */
export function protokollieren(beobachter?: (eintrag: Protokolleintrag) => void): void {
	protokollant = beobachter;
}

/**
 * Die gewählte Handlung ausführen.
 *
 * **Aus `ausfuehren` herausgelöst** (5.88), damit der Protokollant ein Ergebnis vor sich
 * hat statt zwanzig `return`s. Der Inhalt ist unverändert.
 */
async function handelnd(
	handlung: NpcAction,
	npcId: string,
	tick: number,
	lage: NonNullable<Awaited<ReturnType<typeof lageAufnehmen>>>,
	verwaltet: boolean
): Promise<Ausgang> {
	/**
	 * Was ein Dienst zurückgab, als Fehlschlag gebucht.
	 *
	 * **Die Dienste liefern alle dieselbe Form** (`{ ok: false, reason }`), und bis 5.21
	 * warf `ausfuehren` sie samt und sonders weg. Deshalb sah ein Fehlversuch in der
	 * Statistik aus wie eine getane Arbeit: `BUY_PLOT: 466` waren fünf Käufe und 461
	 * vergebliche Anläufe.
	 *
	 * `undefined` heißt: gar nicht erst versucht — auch das ist ein Fehlschlag, nur einer
	 * ohne Grund vom Dienst. Er heißt dann `NOT_ATTEMPTED`, denn eine Handlung, die
	 * gewählt, aber nicht ausgeführt wurde, ist der stillste Fehler von allen.
	 */
	const buch = (
		action: NpcAction,
		ergebnis?: { ok: boolean; reason?: string; missing?: { itemId: string }[] }
	): Ausgang => {
		if (ergebnis === undefined) return { action, failure: 'NOT_ATTEMPTED' };
		if (ergebnis.ok) return { action };
		// **Was fehlte und wer nicht zahlen konnte, steht mit im Schlüssel** (0.8.3):
		// `CRAFT/NOT_IN_STOCK:FLOUR`, `WORK/EMPLOYER_BROKE:Bäckerei`.
		let grund: string = ergebnis.reason ?? 'UNKNOWN';
		const waren: string[] = (ergebnis.missing ?? []).map((posten) => posten.itemId);
		if (waren.length > 0) grund += `:${waren.join('+')}`;
		if (grund === 'EMPLOYER_BROKE') grund += `:${lage.employerName ?? 'Stadtkasse'}`;
		return { action, failure: grund };
	};
	/**
	 * **Und womit die Kammer voll ist** (0.9.1): `BUY_MATERIAL/INVENTORY_FULL` stand im ersten
	 * Lauf mit `SURVEY` 1268 Mal im Bericht, und ohne den Inhalt war nicht zu sagen, ob die
	 * Kammer zu klein ist oder mit etwas anderem vollsteht. Kostet eine Abfrage, nur hier.
	 */
	const buchMitKammer = async (
		action: NpcAction,
		ergebnis?: { ok: boolean; reason?: string; missing?: { itemId: string }[] }
	): Promise<Ausgang> => {
		const ausgang: Ausgang = buch(action, ergebnis);
		if (ausgang.failure !== 'INVENTORY_FULL') return ausgang;
		const kammer = (await needService.getStock(npcId)).sort((a, b) => b.quantity - a.quantity);
		const belegt: number = kammer.reduce((summe, p) => summe + p.quantity, 0);
		ausgang.failure += `:${belegt}=${kammer
			.slice(0, 2)
			.map((p) => p.itemId)
			.join('+')}`;
		return ausgang;
	};

	switch (handlung) {
		case 'EAT':
			return buch('EAT', await needService.eatItem(npcId, 'BREAD', lage.brotQuelle));

		case 'BUY_FOOD': {
			// **Zuerst beim Nachbarn.** Das billigste Angebot in der Stadt geht dem
			// Kornspeicher vor — sonst bliebe die Krücke aus 4.6a für immer die einzige
			// Quelle, und ein Bäcker fände nie einen Kunden.
			//
			// Die Menge muss dabei **am Preis des Angebots** hängen und nicht am
			// Kornspeicherpreis: Sonst versucht ein NPC mit zwanzig Münzen fünf Laibe zu
			// sechs zu kaufen, scheitert am Geld und landet doch wieder beim Amt. Genau
			// so ist es beim ersten Durchlauf passiert.
			// **Und nur so viel, wie in die Kammer passt** (0.14.1). Wer fünf Laibe wollte und
			// Platz für drei hatte, bekam bis dahin keinen. Ist gar kein Platz, kommt erst
			// etwas anderes weg: Hunger geht vor Bretter.
			const platz: number = lage.state.inventoryFree;
			if (platz === 0) {
				const raus = (await needService.getStock(npcId))
					.filter((posten) => !posten.nourishment)
					.sort((a, b) => b.quantity - a.quantity)[0];
				if (raus && lage.marketId) {
					return buch(
						'SELL',
						await tradeService.placeOffer(
							npcId,
							lage.marketId,
							raus.itemId,
							Math.min(lage.ueberhang + BREAD_RESERVE, raus.quantity),
							getItemTemplate(raus.itemId)?.basePrice ?? 1
						)
					);
				}
			}
			const angebot = lage.cheapestBread;
			if (angebot && angebot.quantity > 0 && angebot.pricePerUnit > 0) {
				const bezahlbar: number = Math.floor(lage.money / angebot.pricePerUnit);
				const wieviel: number = Math.min(BREAD_RESERVE, angebot.quantity, bezahlbar, platz);
				if (wieviel > 0) {
					const gekauft = await tradeService.buyFromOffer(npcId, angebot.id, wieviel);
					if (gekauft.ok) return { action: 'BUY_FOOD' };
				}
			}
			return buchMitKammer(
				'BUY_FOOD',
				await needService.buyFromGranary(
					npcId,
					'BREAD',
					Math.max(1, Math.min(BREAD_RESERVE, lage.leisten, platz))
				)
			);
		}

		case 'TAKE_JOB':
			return buch(
				'TAKE_JOB',
				lage.jobId
					? await employmentService.takeJob(npcId, lage.jobId, lage.switchJob ?? false)
					: undefined
			);

		case 'WORK':
			// Wer eine Stelle hat, arbeitet dort — der Ertrag geht in den Betrieb, der Lohn
			// an ihn. Nur wer keine hat, verdingt sich tageweise.
			if (lage.state.hasJob) {
				return buch('WORK', await employmentService.workForEmployer(npcId));
			}
			// **Oder auf der Erschließung** (5.92): Dieselbe Lohnarbeit, nur ohne Haus —
			// Wege, Gräben, Vermessung, bezahlt aus der Stadtkasse. Welches von beiden es
			// wird, hat die Lageaufnahme nach dem Lohn entschieden; hier steht höchstens
			// eines von beiden.
			if (lage.surveyPlotId) {
				return buch('WORK', await auctionService.surveyForHire(npcId, lage.surveyPlotId));
			}
			return buch(
				'WORK',
				lage.workplaceId
					? await buildingActionService.doBuildingAction('REPAIR_FOR_HIRE', npcId, lage.workplaceId)
					: undefined
			);

		// **Mitarbeiten an der Erschließung, auf deren Boden er wartet** (0.9.1, Punkt 124).
		// Dieselbe Schicht wie die eines Tagelöhners, mit demselben Lohn.
		case 'SURVEY':
			return buch(
				'SURVEY',
				lage.surveySiteId ? await auctionService.surveyForHire(npcId, lage.surveySiteId) : undefined
			);

		case 'MOVE_IN':
			// Derselbe Weg, den seit 5.6 auch ein Spieler nimmt — samt Prüfung und
			// Chronikeintrag. Zwei Fassungen desselben Einzugs waren eine zu viel: Die
			// eine kannte das eigene Haus nicht, die andere schon.
			return buch(
				'MOVE_IN',
				lage.homeId ? await buildingService.moveInto(npcId, lage.homeId) : undefined
			);

		case 'COURT': {
			if (!lage.matchId) return buch('COURT', undefined);

			const geworben = await familyService.courtSomeone(npcId, lage.matchId);
			// Und wenn die Zuneigung reicht, wird auch geheiratet. Der Antrag prüft das
			// selbst — ein Fehlschlag ist hier kein Fehler, sondern ein „noch nicht", und
			// deshalb zählt für die Diagnose das Werben und nicht der Antrag.
			await familyService.propose(npcId, lage.matchId);
			return buch('COURT', geworben);
		}

		case 'WEAR_GARMENT':
			return buch('WEAR_GARMENT', await needService.wearGarment(npcId));

		case 'DRINK_TONIC':
			return buch('DRINK_TONIC', await needService.drinkTonic(npcId));

		case 'BUY_GARMENT': {
			// Genau eines: Ein zweites Gewand im Schrank nützt niemandem, solange nur eines
			// getragen werden kann.
			const angebot = lage.cheapestGarment;
			return buch(
				'BUY_GARMENT',
				angebot ? await tradeService.buyFromOffer(npcId, angebot.id, 1) : undefined
			);
		}

		case 'BUY_TONIC': {
			const angebot = lage.cheapestTonic;
			return buch(
				'BUY_TONIC',
				angebot ? await tradeService.buyFromOffer(npcId, angebot.id, 1) : undefined
			);
		}

		case 'SELL': {
			// **Zum Grundpreis, nicht darunter und nicht darüber.** Ein NPC, der Preise
			// aushandelt, wäre ein eigenes System; der Katalogpreis ist der Anker, den es
			// ohnehin gibt, und er lässt Spielern Raum, ihn zu unterbieten.
			const ware = lage.sellable;
			if (ware && lage.workshopId) {
				// Erst ins Lager, dann ans Schild: Im eigenen Laden verkauft man aus dem
				// Betrieb, nicht aus der Tasche.
				if (ware.inInventory > 0) {
					// Dieselbe Tür wie beim Spieler, der auf 'Einlagern' klickt.
					await tradeService.moveToStock(npcId, lage.workshopId, ware.itemId, ware.inInventory);
				}
				const preis: number = getItemTemplate(ware.itemId)?.basePrice ?? 1;
				return buch(
					'SELL',
					await tradeService.placeOffer(npcId, lage.workshopId, ware.itemId, ware.quantity, preis)
				);
			}

			// **Der zweite Weg** (5.18): Was nicht aus dem eigenen Betrieb kommt, geht an den
			// Marktplatz — gegen Standgeld, aber überhaupt. Hier wird nicht eingelagert: Der
			// Stand verkauft aus der eigenen Habe, das ist der Unterschied zum Laden.
			if (lage.surplus && lage.marketId) {
				const preis: number = getItemTemplate(lage.surplus.itemId)?.basePrice ?? 1;
				return buch(
					'SELL',
					await tradeService.placeOffer(
						npcId,
						lage.marketId,
						lage.surplus.itemId,
						lage.surplus.quantity,
						preis
					)
				);
			}
			return buch('SELL', undefined);
		}

		case 'CRAFT':
			return buch(
				'CRAFT',
				lage.workshopId
					? await productionService.craft(npcId, lage.workshopId, lage.craftItemId)
					: undefined
			);

		case 'HARVEST':
			return buch(
				'HARVEST',
				lage.leaseId ? await productionService.harvest(npcId, lage.leaseId) : undefined
			);

		case 'LEASE':
			return buch(
				'LEASE',
				lage.leasableId ? await productionService.leasePlot(npcId, lage.leasableId) : undefined
			);

		case 'BUILD': {
			const vorlage =
				lage.workshopOptionId !== undefined
					? buildingService.getBuildingOption(lage.workshopOptionId)
					: undefined;
			return buch(
				'BUILD',
				vorlage && lage.freePlotId
					? await buildingService.build(vorlage, npcId, lage.freePlotId)
					: undefined
			);
		}

		case 'BUY_PLOT': {
			// Das erste freie Stück in der Stadt. Eine Wahl nach Lage gäbe es erst, wenn
			// Lage etwas bedeutete — heute sind alle Grundstücke gleich.
			const frei = await plotService.getFreeBuildingLand(lage.regionId);
			return buch('BUY_PLOT', frei[0] ? await plotService.buyPlot(frei[0].id, npcId) : undefined);
		}

		case 'GIVE_UP_PLOT':
			return buch(
				'GIVE_UP_PLOT',
				lage.emptyPlotId ? await plotService.giveUpPlot(npcId, lage.emptyPlotId) : undefined
			);

		case 'BUY_INPUT': {
			// Für einen Durchgang, und wo reichlich liegt, für einige mehr — wie viel, sagt
			// `inputPurchase`.
			const angebot = lage.missingInputOffer;
			if (!angebot) return buch('BUY_INPUT', undefined);

			const wieviel: number = inputPurchase({
				missing: lage.missingInputCount,
				perCycle: lage.missingInputPerCycle,
				offered: angebot.quantity,
				price: angebot.pricePerUnit,
				money: lage.money,
				reserve: desiredReserve(lage.state.personality, lage.state.foodPrice),
				inventoryFree: roomForGoods(lage.state)
			});
			return buch(
				'BUY_INPUT',
				wieviel > 0 ? await tradeService.buyFromOffer(npcId, angebot.id, wieviel) : undefined
			);
		}

		case 'BUY_MATERIAL': {
			// So viel, wie fehlt — begrenzt durch das Angebot und den Beutel. Wer Stück für
			// Stück kaufte, stünde vier Ticks lang auf einem leeren Bauplatz.
			const angebot = lage.missingMaterialOffer;
			if (!angebot) return buch('BUY_MATERIAL', undefined);
			if (angebot.sellerId === npcId) {
				return buch('BUY_MATERIAL', await tradeService.withdrawOffer(npcId, angebot.id));
			}

			const bezahlbar: number = Math.floor(lage.money / angebot.pricePerUnit);
			const wieviel: number = Math.min(
				lage.missingMaterialCount,
				angebot.quantity,
				bezahlbar,
				roomForGoods(lage.state)
			);
			return buchMitKammer(
				'BUY_MATERIAL',
				wieviel > 0 ? await tradeService.buyFromOffer(npcId, angebot.id, wieviel) : undefined
			);
		}

		// Derselbe Kauf, andere Ware (5.62) — siehe `BUY_WORKSHOP_MATERIAL` in `npc.logic`.
		case 'BUY_WORKSHOP_MATERIAL': {
			const angebot = lage.workshopMaterialOffer;
			if (!angebot) return buch('BUY_WORKSHOP_MATERIAL', undefined);
			if (angebot.sellerId === npcId) {
				return buch('BUY_WORKSHOP_MATERIAL', await tradeService.withdrawOffer(npcId, angebot.id));
			}

			const bezahlbar: number = Math.floor(lage.money / angebot.pricePerUnit);
			const wieviel: number = Math.min(
				lage.workshopMaterialCount,
				angebot.quantity,
				bezahlbar,
				roomForGoods(lage.state)
			);
			return buchMitKammer(
				'BUY_WORKSHOP_MATERIAL',
				wieviel > 0 ? await tradeService.buyFromOffer(npcId, angebot.id, wieviel) : undefined
			);
		}

		// Dasselbe noch einmal für den Ausbau (5.80) — er kostet seit dem Rohbau für
		// Anbauten Material statt Münzen.
		case 'BUY_UPGRADE_MATERIAL': {
			const angebot = lage.upgradeMaterialOffer;
			if (!angebot) return buch('BUY_UPGRADE_MATERIAL', undefined);
			if (angebot.sellerId === npcId) {
				return buch('BUY_UPGRADE_MATERIAL', await tradeService.withdrawOffer(npcId, angebot.id));
			}

			const bezahlbar: number = Math.floor(lage.money / angebot.pricePerUnit);
			const wieviel: number = Math.min(
				lage.upgradeMaterialCount,
				angebot.quantity,
				bezahlbar,
				roomForGoods(lage.state)
			);
			return buchMitKammer(
				'BUY_UPGRADE_MATERIAL',
				wieviel > 0 ? await tradeService.buyFromOffer(npcId, angebot.id, wieviel) : undefined
			);
		}

		case 'BUILD_HOME': {
			const vorlage = buildingService.getBuildingOption(WOHNHAUS_OPTION_ID);
			return buch(
				'BUILD_HOME',
				vorlage && lage.freePlotId
					? await buildingService.build(vorlage, npcId, lage.freePlotId)
					: undefined
			);
		}

		case 'RENOVATE':
			return buch(
				'RENOVATE',
				lage.repairId ? await buildingService.renovateBuilding(npcId, lage.repairId) : undefined
			);

		// **Dieselbe Tür wie beim Spieler** (5.29): `upgradeBuilding` prüft Eigentum,
		// Höchststufe, Geld und Kraft. Ein zweiter Satz Regeln für die Simulation wäre
		// genau das, was dieser Dienst durchgehend vermeidet.
		case 'UPGRADE_HOME':
			return buch(
				'UPGRADE_HOME',
				lage.ownHomeId ? await buildingService.upgradeBuilding(npcId, lage.ownHomeId) : undefined
			);

		case 'UPGRADE_WORKSHOP':
			return buch(
				'UPGRADE_WORKSHOP',
				lage.upgradeWorkshopId
					? await buildingService.upgradeBuilding(npcId, lage.upgradeWorkshopId)
					: undefined
			);

		case 'OFFER_JOB':
			// Zum Lohn der Tagelöhnerei: Wer weniger böte, fände niemanden — mehr zu bieten
			// wäre großzügig auf Kosten des eigenen Ertrags.
			return buch(
				'OFFER_JOB',
				lage.jobWorkshopId
					? await employmentService.offerJob(npcId, lage.jobWorkshopId, TAGELOHN)
					: undefined
			);

		case 'VOTE': {
			// Gewählt wird nach Zuneigung — es gibt kein eigenes Wahlkampfsystem, und das
			// ist der Punkt: Wer über Jahre Beziehungen gepflegt hat, hat Stimmen.
			const zettel = lage.ballot;
			if (!zettel) return buch('VOTE', undefined);

			const zuneigungen = [];
			for (const kandidat of zettel.candidates) {
				const stand = await relationshipService.getAffection(npcId, kandidat.id, tick);
				zuneigungen.push({ candidateId: kandidat.id, affection: stand.affection });
			}
			const gewaehlt: string | undefined = npcChoice(npcId, zuneigungen);
			return buch(
				'VOTE',
				gewaehlt ? await electionService.vote(npcId, lage.regionId, gewaehlt) : undefined
			);
		}

		case 'IDLE':
			// **Der einzige Fall, in dem der Grund interessant ist.** Ein Verwalteter zählt
			// nicht mit: Seine engeren Befugnisse sind der Grund, und den kennen wir.
			if (verwaltet) return { action: 'IDLE' };
			{
				const grund: IdleReason = idleReason(lage.state);
				return { action: 'IDLE', idleReason: grund, idleDetail: idleDetail(lage.state, grund) };
			}
	}
}

/** Alles, was die Entscheidung braucht — und die Ziele, die sie voraussetzt. */
async function lageAufnehmen(
	npcId: string,
	tick: number
): Promise<
	| {
			state: NpcState;
			workplaceId?: string;
			/** Die Erschließung, an der er arbeiten würde — statt an einem Haus (5.92). */
			surveyPlotId?: string;
			surveySiteId?: string;
			homeId?: string;
			matchId?: string;
			jobId?: string;
			/** Ob er dafür seine bisherige Stelle aufgibt (5.99). */
			switchJob?: boolean;
			leisten: number;
			money: number;
			/** Nur fürs Protokoll (5.88) — die Entscheidung kennt keine Namen. */
			name: string;
			regionId: string;
			/** Aus wessen Kammer er isst, wenn nicht aus der eigenen — ein Kind aus dem Haushalt (0.6.0). */
			brotQuelle?: string;
			cheapestBread?: { id: string; quantity: number; pricePerUnit: number };
			cheapestGarment?: { id: string; quantity: number; pricePerUnit: number };
			cheapestTonic?: { id: string; quantity: number; pricePerUnit: number };
			workshopId?: string;
			/** Der Betrieb, in dem er eine Stelle aushängen will (0.15.0). */
			jobWorkshopId?: string;
			/** Was er dort herstellt — bei mehreren Rezepten das, wofür die Zutaten reichen (0.14.1). */
			craftItemId?: string;
			/** Welcher Betrieb ausgebaut wird — nicht unbedingt der, in dem er heute arbeitet. */
			upgradeWorkshopId?: string;
			workshopOptionId?: number;
			freePlotId?: string;
			emptyPlotId?: string;
			employerName?: string;
			employerBuildingId?: string;
			employerWage?: number;
			pfandwert: number;
			leaseId?: string;
			leasableId?: string;
			sellable?: { itemId: string; quantity: number; inInventory: number };
			ballot?: Awaited<ReturnType<typeof electionService.getBallot>>;
			repairId?: string;
			ownHomeId?: string;
			missingMaterialOffer?: Bezugsquelle;
			missingMaterialCount: number;
			workshopMaterialOffer?: Bezugsquelle;
			workshopMaterialCount: number;
			upgradeMaterialOffer?: Bezugsquelle;
			upgradeMaterialCount: number;
			missingInputOffer?: { id: string; quantity: number; pricePerUnit: number };
			missingInputCount: number;
			/** Was ein Durchgang davon verbraucht (0.14.1). */
			missingInputPerCycle: number;
			marketId?: string;
			/** Um wie viele Stücke die Kammer übervoll ist — etwa, weil das Haus verfallen ist (0.14.1). */
			ueberhang: number;
			surplus?: { itemId: string; quantity: number };
	  }
	| undefined
> {
	// **Erst nachwachsen lassen, dann entscheiden.** Der gespeicherte Punktestand ist der
	// von der letzten Handlung; ein NPC, der seit Stunden nichts getan hat, stünde darin
	// bei null und käme nie wieder zum Zug. `getCharacter` schreibt den Zuwachs fort,
	// genau wie beim Aufruf einer Spielerseite — und das ist der Punkt: dieselbe Tür.
	const geladen = await characterService.getCharacter(npcId, tick);
	const npc = geladen ? await Character.findByPk(npcId) : null;
	if (!npc) return undefined;

	const werte = npc.dataValues;
	const brot = getItemTemplate('BREAD')!;

	/**
	 * **Die Häuser der Stadt, einmal je Lageaufnahme** (Punkt 67).
	 *
	 * Bis 5.48 holte sich jeder Helfer die Zeile selbst — der freie Arbeitsplatz, die
	 * fehlende Werkstatt, der Marktplatz —, also dreimal dieselbe Abfrage je NPC und je
	 * Tick. Gemessen wurden 801 Abfragen für einen Tick mit acht Einwohnern, davon fast
	 * zweihundert auf `buildings`.
	 *
	 * **Ein Parameter, kein Zwischenspeicher**: Die Liste lebt genau so lange wie diese
	 * eine Aufnahme. Innerhalb einer Aufnahme handelt niemand, also kann sie nicht
	 * veralten — anders als eine Stadtlage über den ganzen Tick, die nach dem ersten
	 * gebauten Haus falsch wäre.
	 */
	const haeuserDerStadt = await buildingService.getBuildingsInRegion(werte.RegionId, tick);

	// Was er besitzt und was der Markt hergibt, ebenso einmal je Aufnahme (Punkt 67).
	const nachschlag: Nachschlag = nachschlagFuer(npcId, werte.RegionId, haeuserDerStadt, tick);
	const { besitz, billigstes, baustoff } = nachschlag;

	const vorrat = await needService.getStock(npcId);
	// **Wie viel noch in seine Kammer passt** (0.9.2): Material wird ins Inventar gekauft.
	const kammerFrei: number =
		inventoryCapacity(await buildingService.storageAtHome(werte.HomeBuildingId, tick)) -
		vorrat.reduce((summe, posten) => summe + posten.quantity, 0);
	const essbar: number = vorrat
		.filter((posten) => posten.nourishment)
		.reduce((summe, posten) => summe + posten.quantity, 0);

	// **Ein Kind unter zwölf lebt aus dem Haushalt** (0.6.0, Punkt 84). Es arbeitet nicht und
	// isst, was die Eltern — oder die Erwachsenen im selben Haus — in der Kammer haben. Hat es
	// gar keinen Haushalt, darf es weiter für sein Brot arbeiten: Sonst verhungerte eine
	// Waise allein im Haus zwangsläufig, und das wäre eine Härte ohne Ausweg.
	//
	// **Ein Mündel bis zur Volljährigkeit** (0.7.0): Mit zwölf hat es zwar das Arbeitsalter,
	// aber noch keine Eltern, die ihm vorlegen, und keine feste Stelle.
	const lebtVomHaushalt: boolean = !isOfWorkingAge(werte.birthTick, tick) || !!werte.guardianId;
	const haushalt = lebtVomHaushalt ? await householdService.haushaltVon(werte, tick) : undefined;
	const eigenesBrot: number = vorrat.find((posten) => posten.itemId === 'BREAD')?.quantity ?? 0;
	const brotQuelle: string | undefined =
		haushalt && eigenesBrot === 0 ? haushalt.brotBei : undefined;
	const kindHungert: boolean = await hungerndesKind(npcId, tick);

	// Was der Markt hergibt: Ohne Angebot kein Kauf — und ohne Kauf keine Nachfrage für
	// die Betriebe aus 4.10 und 4.11.
	const gewand = await billigstes('GARMENT');
	const trank = await billigstes('TONIC');

	// Was er selbst besitzt und betreibt (4.13).
	const eigene = await buildingService.getBuildingsOfCharacter(npcId, tick);
	const werkstaetten = eigene.filter(
		(haus) => buildingService.getBuildingOption(haus.optionId)?.type === 'CRAFT'
	);
	// **Der Betrieb, in dem er heute arbeitet** (0.14.1) — nicht mehr der erste, den die
	// Datenbank nennt.
	const werkstatt = await heutigerBetrieb(werkstaetten, vorrat, werte.RegionId, nachschlag);
	// **Ausgebaut wird immer derselbe**, sonst wechselte mit dem Betrieb auch das Vorhaben, und
	// er verkaufte heute wieder, was er gestern dafür gekauft hat (Punkt 128).
	const ausbauWerkstatt =
		werkstaetten.find((haus) => {
			const vorlage = buildingService.getBuildingOption(haus.optionId);
			return vorlage !== undefined && upgradePrice(vorlage, haus.level) !== undefined;
		}) ?? werkstaetten[0];
	const grundstuecke = await plotService.getPlotsOfCharacter(npcId);
	const leereGrundstuecke = grundstuecke.filter((flaeche) => !flaeche.hasBuilding);
	// Nur für den, den es betrifft: Wer keinen leeren Grund hat, kostet keine Abfrage (Punkt 67).
	const steuerNaht: number =
		leereGrundstuecke.length > 0
			? await lawService.plotTaxSoon(werte.RegionId, grundstuecke.length, tick)
			: 0;
	const freiesBauland: boolean = await plotService.hasFreeBuildingLand(werte.RegionId);
	const flaechen = await productionService.getAreas(npcId, werte.RegionId);
	const eigenePacht = flaechen.find((flaeche) => flaeche.leasedByMe);
	// **Die Fläche, die zum Betrieb passt — nicht die erste beste** (5.84, Punkt 103).
	//
	// Bis hierher nahm ein Pachtwilliger die **erste** freie Fläche mit einem Rohstoff, und
	// das war die Sperre der ganzen Wirtschaft: Im Messlauf lagen dreimal Eichwald und
	// Erzgrube unter Pacht, während das Mühlenfeld mit drei freien Flächen und der
	// Steinbruch unberührt blieben. Ohne Stein keine Quader, ohne Quader **keine Werkstatt
	// überhaupt** — `materialFor` verlangt für jeden Betrieb Bretter, Quader und Eisen. Ein
	// Steinmetz pachtete einen Acker und stand weiter ohne Stein da; vier Bauern und zwei
	// Bäcker warteten auf ein Feld, das frei danebenlag.
	//
	// Gesucht wird deshalb zuerst die Fläche, deren Ernte der eigene Betrieb **verarbeiten
	// kann**; erst wenn es keine gibt, tut es die nächstbeste. Für einen ohne Werkstatt
	// ändert sich nichts.
	const gebraucht: string[] =
		werkstatt !== undefined
			? (buildingService.getBuildingOption(werkstatt.optionId)?.recipes ?? []).flatMap((rezept) =>
					rezept.input.map((zutat) => zutat.itemId)
				)
			: [];
	const freieFlaechen = flaechen.filter((flaeche) => !flaeche.leased && flaeche.resourceType);
	const freieFlaeche =
		freieFlaechen.find((flaeche) => gebraucht.includes(flaeche.resourceType!)) ?? freieFlaechen[0];
	// **Wer schon einen Betrieb hat, darf einen zweiten gründen** (0.15.0, Punkt 117) — wenn er
	// unternehmend ist, keiner seiner Betriebe gerade Baustelle ist und er alles bezahlen kann.
	const zweiter =
		werkstatt && isEnterprising(werte) && !werkstaetten.some(isUnderConstruction)
			? await zweiterBetrieb(haeuserDerStadt, werte.RegionId, nachschlag, tick)
			: undefined;
	const zweiterBezahlbar: boolean =
		zweiter !== undefined &&
		werte.money - desiredReserve(werte, brot.basePrice) >=
			(grundstuecke.some((flaeche) => !flaeche.hasBuilding)
				? 0
				: freiesBauland
					? PLOT_PRICE
					: Infinity) +
				(await zweiterBetriebMaterial(zweiter.optionId, besitz, baustoff));
	const werkstattLuecke = werkstatt
		? zweiterBezahlbar
			? zweiter
			: undefined
		: await fehlendeWerkstatt(haeuserDerStadt, npcId, werte.RegionId, nachschlag);

	// Ein eigenes Dach und was daran hängt (4.14).
	const wohnhaus = eigene.find(
		(haus) => buildingService.getBuildingOption(haus.optionId)?.type === 'RESIDENCE'
	);
	const platz: number | null = await buildingService.freierWohnraum(werte.HomeBuildingId);
	const hausVorlage = buildingService.getBuildingOption(WOHNHAUS_OPTION_ID);
	// **Der eigene Rohbau zuerst** (5.76). Er steht hier neben den baufälligen Häusern,
	// weil es für den Entschluss dasselbe ist — „bring dein Haus voran" —, und er kommt
	// vor ihnen, weil ein halbfertiges Haus dringender ist als ein angeschlagenes: In dem
	// einen wohnt niemand, das andere steht.
	const eigenerRohbau = eigene.filter(isUnderConstruction)[0];
	const baufaellig = eigenerRohbau ?? eigene.filter((haus) => haus.condition < REPAIR_BELOW)[0];

	// Was ein Ausbau jetzt kostete — **mit dem Winteraufschlag**, mit dem auch `upgrade()`
	// rechnet. Ohne ihn nennte die Entscheidung im Frost einen Preis, den die Handlung
	// nicht hält, und der NPC versuchte es Tick für Tick vergeblich.
	const jahreszeit: Season = seasonOf(tick);
	/** Nur, was fertig ist — ein Rohbau kennt weder Ausbau noch Ertrag (5.76). */
	const fertig = <T extends { underConstruction: boolean }>(haus: T | undefined): T | undefined =>
		haus && !isUnderConstruction(haus) ? haus : undefined;
	const ausbaupreis = (haus: { optionId: number; level: number } | undefined): number | null => {
		if (!haus) return null;
		const vorlage = buildingService.getBuildingOption(haus.optionId);
		const grundpreis: number | undefined = vorlage ? upgradePrice(vorlage, haus.level) : undefined;
		return grundpreis === undefined ? null : Math.ceil(grundpreis * buildingCostFactor(jahreszeit));
	};
	// **Ein Rohbau verlangt kein Material mehr** (5.76): Es steckt seit dem Anlegen darin,
	// und was noch fehlt, ist Arbeit. Verlangte die Entscheidung hier trotzdem Bretter,
	// schickte sie den Bauherrn erst einkaufen und dann an eine Baustelle, die nichts
	// davon braucht.
	const materialBedarf = eigenerRohbau
		? []
		: baufaellig
			? // **Das Holz für einen Anlauf, nicht für das ganze Haus** (5.78): Eine
				// Renovierung bringt zwanzig Zustandspunkte. Die alte Rechnung ließ einen NPC
				// das Material von fünf Anläufen zusammenkaufen, ehe er den ersten begann.
				renovationMaterial(
					Math.min(RENOVATION_PER_ACTION, Math.ceil(CONDITION_MAX - baufaellig.condition))
				)
			: hausVorlage
				? materialFor(levelOf(hausVorlage, 1).price, hausVorlage.type)
				: [];

	// Was die nächste Werkstatt an Material verlangt — sonst versucht er es in jedem Tick
	// aufs Neue.
	const werkstattVorlage =
		werkstattLuecke !== undefined
			? buildingService.getBuildingOption(werkstattLuecke.optionId)
			: undefined;
	const werkstattMaterial = werkstattVorlage?.recipes?.some((rezept) =>
		['PLANK', 'BLOCK', 'IRON'].includes(rezept.outputItemId)
	)
		? []
		: werkstattVorlage
			? materialFor(levelOf(werkstattVorlage, 1).price, werkstattVorlage.type)
			: [];
	const fehltMaterial = await fehlendesMaterial(besitz, materialBedarf);
	const material = fehltMaterial ? await baustoff(fehltMaterial.itemId) : undefined;
	// Dasselbe für die Werkstatt (5.62). **Eine eigene Abfrage und keine geteilte**: Das
	// Wohnhaus braucht Bretter, die Werkstatt Quader und Eisen dazu — wer beides über
	// dieselbe Angabe führt, spart auf die eine Ware und kauft die andere.
	// **Welcher Ausbau steht an, und was fehlt dafür** (5.80)? Höchstens einer kommt in
	// Frage — das Haus, wenn es voll ist, sonst die Werkstatt —, und welcher es wird,
	// entscheidet die Bedürfnishierarchie in `npc.logic`. Hier wird nur beschafft, was der
	// dort mögliche Ausbau verlangt.
	//
	// **„Wenn es voll ist" stand bis 0.11.8 nur im Kommentar** (Punkt 128). Der Code nahm
	// jedes fertige Wohnhaus, auch eines mit freien Betten. Ein Werkstattbesitzer mit Haus
	// sparte deshalb auf die Bretter für den Hausausbau, und hatte er sie, wählte er
	// `UPGRADE_WORKSHOP` — der an Quadern und Eisen scheiterte, die nie gekauft wurden.
	// Dieselbe Bedingung wie in `eigenesDach`: verheiratet, eigenes Haus, kein Bett frei.
	const hausVoll: boolean = werte.spouseId !== null && wohnhaus !== undefined && (platz ?? 0) <= 0;
	// **Und nur, wenn es noch wachsen kann** (0.14.1): Ein Großhaus verlangt kein Material, und
	// dieses „nichts fehlt" galt dann auch für die Werkstatt — er wollte sie Tick für Tick ohne
	// ein Brett ausbauen.
	const hausWaechst: boolean = hausVoll && ausbaupreis(fertig(wohnhaus)) !== null;
	const auszubauen = (hausWaechst ? fertig(wohnhaus) : undefined) ?? fertig(ausbauWerkstatt);
	const ausbauVorlage = auszubauen
		? buildingService.getBuildingOption(auszubauen.optionId)
		: undefined;
	const ausbauMaterial =
		ausbauVorlage && auszubauen ? upgradeMaterial(ausbauVorlage, auszubauen.level) : [];
	const fehltAusbauMaterial = await fehlendesMaterial(besitz, ausbauMaterial);
	const ausbauBaustoff = fehltAusbauMaterial
		? await baustoff(fehltAusbauMaterial.itemId)
		: undefined;
	const ausbauKosten: number | null = fehltAusbauMaterial
		? await restkosten(besitz, baustoff, ausbauMaterial)
		: null;
	// **Gebunden wird nur, was sich zu Ende bringen lässt** (0.14.2). Wer den Rest nicht
	// bezahlen kann, behält das schon Gekaufte nicht länger: Es geht an den Markt, wo es einer
	// verbaut. Spart er später genug, kauft er alles auf einmal und baut im nächsten Tick aus.
	// Und nur, wenn er ihn überhaupt vorhat: Die Werkstatt baut nur aus, wer unternehmend ist.
	const ausbauVorgehabt: boolean =
		auszubauen !== undefined && (hausWaechst || isEnterprising(werte));
	const ausbauGesichert: boolean =
		ausbauVorgehabt &&
		(ausbauKosten === null || werte.money - desiredReserve(werte, brot.basePrice) >= ausbauKosten);

	const fehltWerkstattMaterial = await fehlendesMaterial(besitz, werkstattMaterial);
	const werkstattBaustoff = fehltWerkstattMaterial
		? await baustoff(fehltWerkstattMaterial.itemId)
		: undefined;
	// **Im Rohbau wird niemand eingestellt** (0.8.4) — `offerJob` lehnt mit
	// `UNDER_CONSTRUCTION` ab, und bis dahin versuchte der Bauherr es jeden Tick aufs Neue.
	//
	// **Und in jedem seiner Betriebe** (0.15.0): Bis hierher suchte einer nur dort Leute, wo er
	// heute selbst arbeitete — wer einen zweiten Betrieb gründete, hätte ihn allein betrieben.
	let stellenBetrieb: string | undefined;
	for (const haus of werkstatt ? [werkstatt, ...werkstaetten] : []) {
		if (isUnderConstruction(haus)) continue;
		if (await employmentService.hasUnofferedPosition(haus)) {
			stellenBetrieb = haus.id;
			break;
		}
	}
	const stelleFrei: boolean = stellenBetrieb !== undefined;
	// In einem Rohbau steht keine Werkbank — er zählt als eigene Werkstatt (sonst baute
	// sein Besitzer eine zweite), aber herstellen lässt sich darin nichts.
	const herstellbar: string | undefined =
		werkstatt && !isUnderConstruction(werkstatt)
			? await machbar(besitz, werkstatt, werte.RegionId)
			: undefined;
	const kannHerstellenJetzt: boolean = herstellbar !== undefined;
	const fehlendeZutat =
		werkstatt && !kannHerstellenJetzt ? await fehlendeRezeptZutat(werkstatt, vorrat) : undefined;
	const zutatAngebot = fehlendeZutat ? await billigstes(fehlendeZutat.itemId) : undefined;
	// **Fehlt der Stadt, was er herstellt?** (0.14.1) Dann geht die Werkstatt der Pacht vor.
	// Nur gefragt, wo es etwas entscheidet: Er hat eine Pacht, ihm fehlt eine Zutat, es gibt
	// sie zu kaufen, und seine eigene Fläche gibt sie nicht her.
	const eigeneErnte: string | undefined = productionService.harvestRecipe(
		eigenePacht?.resourceType ?? null
	)?.outputItemId;
	const wareFehlt: boolean =
		werkstatt !== undefined &&
		eigenePacht !== undefined &&
		zutatAngebot !== undefined &&
		fehlendeZutat?.itemId !== eigeneErnte &&
		(await inDerStadt(werkstatt, werte.RegionId)) < SCARCE_BELOW;
	// Der zweite Verkaufsweg (5.18) — nur befragt, wenn der eigene Laden nichts hergibt:
	// Was dort hängt, kostet kein Standgeld.
	// **Erst fragen, ob es etwas zu verkaufen gibt — dann erst, wo und zu welchem Preis.**
	// Die Reihenfolge ist eine Frage der Kosten: Der Überschuss steht in der eigenen
	// Inventar (eine Abfrage), der Marktplatz verlangt die Häuserzeile der Stadt und das
	// Standgeld einen Blick ins Gesetzbuch. Beides je NPC und Tick abzufragen, obwohl im
	// Regelfall nichts übrig ist, hat den Durchlauf spürbar verteuert.
	//
	// **Das Ausbaumaterial gehört zum Behalten** (0.11.8, Punkt 128). Es fehlte hier, und so
	// verkaufte ein NPC die Bretter, die er im Tick davor für den Ausbau gekauft hatte, auf
	// dem Markt wieder — und kaufte sie danach von vorn. Im Messlauf vom 10.12. kaufte so
	// einer neunmal je ein bis drei Bretter auf zwölf, ohne je mehr als drei zu besitzen.
	// Wer mehrere Betriebe hat, verkauft nur aus dem Lager: In seiner Kammer kann Material für
	// einen anderen liegen — die Bretter für den Ausbau der Bäckerei etwa (0.14.1).
	const zuVerkaufen = werkstatt
		? await unverkauftes(
				werkstatt,
				werkstaetten.length > 1 ? [] : vorrat,
				// **Und behält, was der Ausbau braucht** (0.14.2) — die Steinmetzin ihre Quader.
				ausbauGesichert ? ausbauMaterial : []
			)
		: undefined;
	const rohUeberschuss = zuVerkaufen
		? undefined
		: await marktUeberschuss(besitz, werkstaetten, [
				...materialBedarf,
				...werkstattMaterial,
				...(ausbauGesichert ? ausbauMaterial : [])
			]);
	// Auch ohne Überschuss gefragt (0.14.1): Wer hungert und die Kammer voll verplantem Material
	// hat, muss davon etwas zum Markt tragen können. Kostet keine Abfrage.
	const marktplatz = marktplatzIn(haeuserDerStadt);
	const standgeld: number = rohUeberschuss ? await lawService.rate(werte.RegionId, 'STALL_FEE') : 0;
	// **Wer das Standgeld nicht hat, hat keinen Stand.** Ohne diese Frage wählte ein
	// mittelloser NPC `SELL` in jedem Tick aufs Neue, die Handlung scheiterte am
	// Standgeld, die Ware blieb liegen — und der nächste Tick begann von vorn. Dieselbe
	// Falle wie beim leeren Bauplatz (4.14), nur teurer: Jeder Versuch ist eine
	// Transaktion.
	const ueberschuss =
		rohUeberschuss && marktplatz && werte.money >= standgeld ? rohUeberschuss : undefined;

	// Läuft eine Wahl, bei der er noch nicht abgestimmt hat? (4.16)
	const wahlzettel = await electionService.getBallot(werte.RegionId, npcId);
	// **Und ob er überhaupt wählen darf** (5.72, Punkt 97). Bis hierher fragte die Lage nur,
	// ob eine Wahl läuft und ob er schon abgestimmt hat — nicht, ob er Bürger ist. Ein
	// Zugezogener wählt aber erst nach einer Wahlperiode mit (5.24), und `electionService`
	// weist ihn dann mit `NOT_A_CITIZEN` ab. Der Entschluss fiel trotzdem: In einem Lauf
	// über 2000 Ticks 900 Wahlgänge, davon **850 vergeblich** — die höchste Fehlschlagquote
	// der Welt nach der leeren Stadtkasse.
	//
	// Dieselbe Lücke wie in den Punkten 59, 63 und 87: Die Entscheidung prüfte etwas
	// anderes als die Ausführung. Wer nicht wählen darf, soll es gar nicht erst vorhaben —
	// sonst ist der Tick verbrannt und die Buchführung meldet eine Handlung, die keine war.
	const wahlLaeuft: boolean =
		wahlzettel !== undefined &&
		!wahlzettel.iVoted &&
		wahlzettel.candidates.length > 0 &&
		isSettled(werte.arrivedTick ?? null, tick);

	const arbeit = await freierArbeitsplatz(haeuserDerStadt, npcId, werte.RegionId, nachschlag);
	const arbeitsplatz: string | undefined = arbeit?.art === 'BUILDING' ? arbeit.id : undefined;
	const vermessung: string | undefined = arbeit?.art === 'SURVEY' ? arbeit.id : undefined;
	const stelle = await employmentService.getJobOf(npcId);
	// Wer schon eine Stelle hat, sieht sich nicht um — ein NPC, der jede Stunde den
	// Arbeitgeber wechselt, wäre kein Handwerker, sondern ein Flattermann.
	const offen = stelle ? [] : await nachschlag.offeneStellen();
	const besser = offen.filter((angebot) => isWorthTaking(angebot.wage, TAGELOHN))[0];
	// Wer keinen eigenen Betrieb hat, sieht sich nach einer Stelle um, wo die Stadt Hände
	// braucht (5.99, Punkt 115) — auch, wenn er schon eine hat.
	const knappeStelle = werkstatt
		? undefined
		: await stelleImKnappenBetrieb(werte.RegionId, haeuserDerStadt, stelle, nachschlag);
	const unterkunft = werte.HomeBuildingId
		? undefined
		: await freierWohnplatz(werte.RegionId, npcId);
	const partner = werte.spouseId ? undefined : await naechsterPartner(npc.dataValues, tick);

	// **Eine Erschließung zum Mitarbeiten** (0.9.1, Punkt 124) — nur für den, der keinen
	// Bauplatz hat und keinen kaufen kann; alle anderen kostet das keine Abfrage.
	const erschliessung: string | undefined =
		!freiesBauland && !grundstuecke.some((flaeche) => !flaeche.hasBuilding)
			? await zahlbareBaustelle(werte.RegionId, await nachschlag.koennen('CONSTRUCTION'))
			: undefined;

	return {
		surveySiteId: erschliessung,
		// **Am Kornspeicherpreis gerechnet, nicht am Grundpreis** — denn dorthin führt
		// diese Zahl. Seit dem Aufschlag (Punkt 85) sind das zwei verschiedene, und wer
		// mit der kleineren rechnet, bestellt fünf Laibe und bekommt `NOT_ENOUGH_MONEY`.
		leisten: Math.floor(werte.money / granaryPrice(brot.basePrice)),
		// **Nur fürs Protokoll** (5.88): Eine Kennung sagt beim Lesen nichts, ein Name
		// schon — und die Entscheidung selbst rührt ihn nicht an.
		name: werte.firstName,
		money: werte.money,
		// Wer ihm den Lohn schuldet, wenn er ihn nicht zahlen kann (0.8.3, nur fürs Log).
		employerName: stelle?.buildingName,
		employerBuildingId: stelle?.buildingId,
		employerWage: stelle?.wage,
		pfandwert: pfandwert(grundstuecke.length, eigene),
		regionId: werte.RegionId,
		brotQuelle,
		cheapestBread: await billigstes('BREAD'),
		workplaceId: arbeitsplatz,
		surveyPlotId: vermessung,
		homeId: unterkunft,
		matchId: partner,
		jobId: knappeStelle?.buildingId ?? besser?.buildingId,
		switchJob: knappeStelle !== undefined && stelle !== undefined,
		state: {
			personality: {
				courage: werte.courage,
				diligence: werte.diligence,
				greed: werte.greed,
				sociability: werte.sociability,
				ambition: werte.ambition,
				agreeableness: werte.agreeableness
			},
			actionPoints: werte.actionPoints,
			money: werte.money,
			satiety: needService.satietyOf(werte, tick),
			food: essbar + (brotQuelle && haushalt ? haushalt.brot : 0),
			hasHome: werte.HomeBuildingId !== null,
			homeAvailable: unterkunft !== undefined,
			isMarried: werte.spouseId !== null,
			isAdult: ageInYears(werte.birthTick, tick) >= AGE_OF_MAJORITY,
			workAvailable:
				(arbeit !== undefined || stelle !== undefined) &&
				(haushalt === undefined || haushalt.leute.length === 0),
			childHungry: kindHungert,
			hasJob: stelle !== undefined,
			betterJobAvailable: besser !== undefined,
			scarceJobAvailable: knappeStelle !== undefined,
			matchAvailable: partner !== undefined,
			foodPrice: brot.basePrice,
			// Was über das Nötigste hinausgeht (4.12). Ohne diese fünf Angaben kauft ein
			// NPC ausschließlich Nahrung, und jeder Beruf außer dem Bäcker bliebe ohne
			// Kundschaft.
			wearsGarment: garmentIntact(werte.wornSinceTick, tick),
			garmentInStock: menge(vorrat, 'GARMENT'),
			tonicInStock: menge(vorrat, 'TONIC'),
			garmentPrice: gewand?.pricePerUnit ?? null,
			tonicPrice: trank?.pricePerUnit ?? null,
			// Die fünfte Stufe (4.13).
			ownsWorkshop: werkstatt !== undefined,
			hasFreePlot: grundstuecke.some((flaeche) => !flaeche.hasBuilding),
			secondWorkshop: werkstatt !== undefined && werkstattLuecke !== undefined,
			emptyPlots: leereGrundstuecke.length,
			plotTaxDueSoon: steuerNaht,
			materialMissingItem: fehltMaterial?.itemId ?? null,
			workshopMaterialMissingItem: fehltWerkstattMaterial?.itemId ?? null,
			workshopGapName: werkstattVorlage?.initialName ?? null,
			landReserve: landReserve(
				await grundsteuersatz(werte.RegionId, tick),
				grundstuecke.length + 1,
				PLOT_PRICE
			),
			hasLease: eigenePacht !== undefined,
			leaseAvailable: freieFlaeche !== undefined,
			surveyAvailable: erschliessung !== undefined,
			inventoryFree: Math.max(0, kammerFrei),
			ownStockToSell:
				(zuVerkaufen?.quantity ?? 0) + (marktplatz ? (ueberschuss?.quantity ?? 0) : 0),
			workshopStockToSell: zuVerkaufen?.quantity ?? 0,
			canCraft: kannHerstellenJetzt,
			inputPrice: zutatAngebot?.pricePerUnit ?? null,
			craftBeforeHarvest: wareFehlt,
			// **Nur, wenn es überhaupt etwas zu kaufen gibt.** Als feste Konstante war der
			// Preis eine Zusage, die die Stadt nicht einlösen konnte: Ist alles Bauland
			// vergeben, scheitert der Kauf, `hasFreePlot` bleibt falsch — und im nächsten
			// Tick versucht es derselbe NPC erneut. Im Messlauf zu 5.16 waren das 466
			// Fehlversuche in sechshundert Ticks. Dieselbe Bauart wie `leaseAvailable`,
			// und derselbe Grund.
			plotPrice: freiesBauland ? PLOT_PRICE : null,
			workshopPrice: werkstattLuecke?.price ?? null,
			workshopMaterialMissing: fehltWerkstattMaterial !== undefined,
			workshopMaterialPrice: werkstattBaustoff?.pricePerUnit ?? null,
			leaseFee: LEASE_FEE,
			// Ein eigenes Dach (4.14).
			homeHasRoom: (platz ?? 0) > 0,
			ownsHome: wohnhaus !== undefined,
			homePrice: hausVorlage ? levelOf(hausVorlage, 1).price : null,
			materialMissing: fehltMaterial !== undefined,
			materialPrice: material?.pricePerUnit ?? null,
			repairNeeded: baufaellig !== undefined,
			// Eine eigene Baustelle ist eigene Arbeit (5.76) — wer eine hat, verdingt sich
			// nicht anderswo, solange sie halbfertig dasteht.
			ownConstruction: eigenerRohbau !== undefined,
			// **Bauen und Herrichten kosten keine Münze mehr** (5.76 und 5.78) — sie kosten
			// Material und Kraft. Stünde hier ein Preis, verlangte die Entscheidung Geld für
			// eine Arbeit, die keines kostet, und wer keines hat, bliebe für immer vor
			// seinem eigenen Haus stehen.
			repairCost: 0,
			// Ausbauen, was steht (5.29) — und was **steht**, nicht was gerade entsteht
			// (5.76): Ein Rohbau lässt sich nicht ausbauen, und ein Entschluss dazu wäre ein
			// verbrannter Tick in jeder Stunde, in der die Unterkunft voll ist.
			homeUpgradePrice: ausbaupreis(fertig(wohnhaus)),
			workshopUpgradePrice: ausbaupreis(fertig(ausbauWerkstatt)),
			upgradeMaterialMissing: fehltAusbauMaterial !== undefined,
			upgradeMaterialPrice: ausbauBaustoff?.pricePerUnit ?? null,
			upgradeMaterialCost: ausbauKosten,
			canOfferJob: stelleFrei,
			// Teilhabe (4.16). Der Fortschritt ist ein Anteil, damit `votingDelay` ihn
			// unabhängig von der Wahlkampfdauer vergleichen kann.
			canVote: wahlLaeuft && ageInYears(werte.birthTick, tick) >= AGE_OF_MAJORITY,
			campaignProgress: wahlzettel
				? Math.min(1, Math.max(0, 1 - (wahlzettel.closesTick - tick) / CAMPAIGN_TICKS))
				: 0
		},
		ballot: wahlzettel,
		repairId: baufaellig?.id,
		ownHomeId: wohnhaus?.id,
		missingMaterialOffer: material,
		missingInputOffer: zutatAngebot,
		missingInputCount: fehlendeZutat?.quantity ?? 0,
		missingInputPerCycle: fehlendeZutat?.perCycle ?? 0,
		marketId: marktplatz,
		ueberhang: Math.max(0, -kammerFrei),
		surplus: ueberschuss,
		missingMaterialCount: fehltMaterial?.quantity ?? 0,
		workshopMaterialOffer: werkstattBaustoff,
		workshopMaterialCount: fehltWerkstattMaterial?.quantity ?? 0,
		upgradeMaterialOffer: ausbauBaustoff,
		upgradeMaterialCount: fehltAusbauMaterial?.quantity ?? 0,
		workshopId: werkstatt?.id,
		jobWorkshopId: stellenBetrieb,
		craftItemId: herstellbar,
		upgradeWorkshopId: ausbauWerkstatt?.id,
		workshopOptionId: werkstattLuecke?.optionId,
		freePlotId: grundstuecke.find((flaeche) => !flaeche.hasBuilding)?.id,
		leaseId: eigenePacht?.plotId,
		leasableId: freieFlaeche?.plotId,
		sellable: zuVerkaufen,
		emptyPlotId: leereGrundstuecke[0]?.id,
		cheapestGarment: gewand,
		cheapestTonic: trank
	};
}

/**
 * Wo man in dieser Stadt für Lohn arbeiten kann.
 *
 * **Seit 5.26 ist das die Instandsetzung öffentlicher Bauten** und nicht mehr die
 * Tagelöhnerei in der städtischen Schmiede. Die war eine Krücke: hineingehen, drei Münzen
 * mitnehmen, und niemand bekam etwas dafür. Jetzt hinterlässt die Arbeit etwas — wer hier
 * schuftet, hält die Stadt instand, und die Stadt zahlt dafür aus derselben Kasse, aus der
 * sie die Instandhaltung ohnehin bezahlt hat.
 *
 * **Das macht Arbeit knapp**, und das ist gewollt: Stehen alle Bauten in voller Güte, gibt
 * es nichts zu tun. Wer nichts hat, muss sich dann anstellen lassen oder selbst etwas
 * anfangen — die Stadt ist kein Arbeitgeber letzter Instanz mehr.
 *
 * Genommen wird der schlechteste Bau: Wo es am nötigsten ist, wird zuerst gearbeitet.
 */
/**
 * Wo für Lohn gearbeitet werden kann — ein Haus oder eine Erschließung.
 *
 * **Die Baustelle der Stadt steht in derselben Reihe wie die Häuser** (5.92, Punkt 102).
 * Sie wäre sonst Arbeit, die niemand findet: Die Vermessung hängt an keinem Gebäude, und
 * wer nur Häuser durchsieht, läuft an ihr vorbei.
 */
export type Arbeitsangebot = { art: 'BUILDING'; id: string } | { art: 'SURVEY'; id: string };

async function freierArbeitsplatz(
	haeuser: Haus[],
	characterId: string,
	regionId: string,
	nachschlag: Nachschlag
): Promise<Arbeitsangebot | undefined> {
	const zuHaben = haeuser.filter(
		(haus) =>
			haus.condition < CONDITION_MAX &&
			haus.ownerCharacterId !== characterId &&
			// **Öffentliche Bauten immer, alles andere nur mit Auftrag** (5.27, Punkt 74).
			// Damit findet ein NPC auch die Arbeit, die ein Hausbesitzer ausgeschrieben hat —
			// sonst blieben private Aufträge liegen, und die Instandsetzung städtischer Bauten
			// wäre die einzige Lohnarbeit der Welt. Drei Schichten je Spieljahr sind kein
			// Einstieg.
			//
			// **Nicht jedes städtische Haus ist ein öffentlicher Bau** (Punkt 79): Was der
			// Stadt aus einem erbenlosen Nachlass zugefallen ist, wartet auf die
			// Versteigerung und nicht auf Handwerker, die die Stadtkasse bezahlt.
			(buildingService.isPublicWorks(haus) || haus.repairWage !== null)
	);

	// **Der beste Lohn zuerst, dann der schlechteste Zustand.** Wer arbeitet, nimmt das
	// bessere Angebot — und unter gleichen Angeboten das, wo es am nötigsten ist.
	const nachLohn = zuHaben.sort(
		(a, b) => (b.repairWage ?? TAGELOHN) - (a.repairWage ?? TAGELOHN) || a.condition - b.condition
	);

	// **Das eigene Können gehört in die Rechnung** (5.82): Bezahlt wird der Aushang mal
	// Können, und wer nur den Aushang prüft, schickt Meister zu Bauherren, die den Meister
	// nicht bezahlen können. Eine Abfrage je Aufnahme — dieselbe Größenordnung wie die
	// Beutel, und aus demselben Grund gerechtfertigt.
	const koennen: number = await nachschlag.koennen('CONSTRUCTION');
	const bestesHaus = (await zahlbare(nachLohn, regionId, koennen))[0];

	// **Und die Erschließung** (5.92). Sie zahlt den Tagelohn wie jeder städtische Bau —
	// wer also anderswo **mehr** geboten bekommt, geht dorthin. Bei gleichem Lohn geht die
	// Vermessung vor: Sie ist das, woran die Stadt am dringendsten hängt, denn ohne
	// Bauland wächst sie nicht (Punkt 93), während ein angeschlagenes Haus wenigstens
	// steht.
	const bestesHausLohn: number = bestesHaus
		? repairWage(bestesHaus.repairWage ?? TAGELOHN, koennen)
		: 0;
	if (bestesHaus && bestesHausLohn > repairWage(TAGELOHN, koennen)) {
		return { art: 'BUILDING', id: bestesHaus.id };
	}

	const baustelle = await zahlbareBaustelle(regionId, koennen);
	if (baustelle) return { art: 'SURVEY', id: baustelle };
	return bestesHaus ? { art: 'BUILDING', id: bestesHaus.id } : undefined;
}

/**
 * Die Erschließung, an der gearbeitet werden kann — wenn die Stadt den Lohn aufbringt.
 *
 * **Geprüft wird der Beutel und nicht nur der Aushang**, dieselbe Lehre wie in 5.81 und
 * 5.82 (Punkt 106): Eine Baustelle, deren Auftraggeber nicht zahlen kann, zieht sonst
 * Tick für Tick jemanden an, lässt eine Transaktion scheitern und steht am nächsten Tag
 * wieder da. Bei der Stadt ist das keine Kleinigkeit — sie kann leer sein, und seit 5.92
 * beschließt sie die Erschließung auch dann.
 */
async function zahlbareBaustelle(regionId: string, koennen: number): Promise<string | undefined> {
	const baustellen = await auctionService.getDevelopments(regionId);
	if (baustellen.length === 0) return undefined;

	const kasse: number = (await Region.findByPk(regionId))?.dataValues.treasury ?? 0;
	if (kasse < repairWage(TAGELOHN, koennen)) return undefined;

	// Die am weitesten gediehene zuerst: Ein fertiges Grundstück nützt mehr als zwei halbe.
	return [...baustellen].sort((a, b) => b.shifts - a.shifts)[0].id;
}

/**
 * Wer den Lohn, den er bietet, auch aufbringt (5.81, Punkt 106).
 *
 * **Der teuerste Fehlschlag der Welt saß genau hier.** `WORK/EMPLOYER_BROKE` wuchs über
 * drei Schritte von 781 auf 5602 und war zuletzt mit Abstand die häufigste vergebliche
 * Handlung: Diese Suche fragte nach dem **Aushang**, nie nach dem Beutel dahinter. Seit
 * jeder Rohbau beim Anlegen einen Bauauftrag aushängt (5.76), auch der eines mittellosen
 * Bauherrn, lief ein Tagelöhner Tick für Tick zu derselben Baustelle, ließ eine
 * Transaktion scheitern und stand am nächsten Tag wieder davor — sortiert wird ja nach dem
 * **besten** Lohn, und der teuerste Aushang stammt gern von dem, der ihn nicht zahlen
 * kann. Dieselbe Lücke wie in den Punkten 59, 63, 87 und 97: Die Entscheidung prüfte etwas
 * anderes als die Ausführung.
 *
 * **Zwei Abfragen, und sie sparen mehr, als sie kosten.** Punkt 67 sitzt bei jeder neuen
 * Abfrage im Nacken — hier ist die Rechnung aber eindeutig: Ein Fehlschlag ist eine
 * **Transaktion**, und fünftausend davon je Messlauf wiegen schwerer als eine gebündelte
 * Lesung je Aufnahme. Gelesen wird nur, was nach der Sortierung überhaupt in Frage kommt.
 *
 * **Geprüft wird der Betrag, der wirklich fließt** — Aushang mal Können (`repairWage`).
 * Mit 5.81 stand hier nur der Aushang, und die Begründung war, ein Meister gerate dann
 * eben „selten" an einen knappen Beutel. **Das war falsch**, und der Messlauf hat es
 * widerlegt: 1689 vergebliche Schichten blieben übrig, weil seit dem Rohbau fast jeder
 * bauen kann und aus drei ausgehängten Münzen bei Können 5 schon fünf werden. Die Abkürzung
 * sparte eine Abfrage und kostete ein Drittel des Erfolgs.
 */
async function zahlbare(haeuser: Haus[], regionId: string, koennen: number): Promise<Haus[]> {
	if (haeuser.length === 0) return [];

	const inhaber: string[] = [
		...new Set(haeuser.map((haus) => haus.ownerCharacterId).filter((id) => id !== null))
	];
	const beutel = new Map<string, number>(
		inhaber.length === 0
			? []
			: (
					await Character.findAll({
						where: { id: { [Op.in]: inhaber } },
						attributes: ['id', 'money']
					})
				).map((person) => [person.dataValues.id, person.dataValues.money])
	);

	// Die Stadtkasse nur nachschlagen, wenn ein städtischer Bau überhaupt dabei ist.
	const städtisch: boolean = haeuser.some((haus) => haus.ownerCharacterId === null);
	const kasse: number = städtisch
		? ((await Region.findByPk(regionId))?.dataValues.treasury ?? 0)
		: 0;

	return haeuser.filter((haus) => {
		const lohn: number = repairWage(haus.repairWage ?? TAGELOHN, koennen);
		const vorhanden: number =
			haus.ownerCharacterId === null ? kasse : (beutel.get(haus.ownerCharacterId) ?? 0);
		return vorhanden >= lohn;
	});
}

/**
 * Ein Wohngebäude mit freiem Platz — das eigene zuerst, sonst das der Stadt.
 *
 * **Das eigene stand bis 5.6a nicht auf der Liste**, und das war ein Fehler mit einem
 * naheliegenden Anlass: Wer ein Wohnhaus **erbt**, bekommt den Eigentumstitel, aber keinen
 * Wohnsitz — `besitzUebertragen` rührt die Bewohner nicht an. Ein obdachloser Erbe zog
 * daraufhin in die städtische Unterkunft, während sein eigenes Haus leer stand.
 *
 * Fremde Privathäuser bleiben ausgenommen: Dort zieht niemand ungefragt ein.
 */
async function freierWohnplatz(regionId: string, characterId: string): Promise<string | undefined> {
	const gebäude = await Building.findAll({
		include: [{ model: Plot, as: 'plot', where: { RegionId: regionId }, required: true }]
	});

	const bewohnbar = gebäude.filter((eintrag) => {
		const vorlage = buildingService.getBuildingOption(eintrag.dataValues.optionId);
		if (!vorlage || residentsAt(vorlage, eintrag.dataValues.level) === 0) return false;
		return (
			eintrag.dataValues.ownerType === 'CITY' || eintrag.dataValues.OwnerCharacterId === characterId
		);
	});

	// Das eigene Dach vor dem der Allgemeinheit: Ein Platz in der Unterkunft, den ein
	// Hausbesitzer belegt, fehlt dem, der keines hat.
	const sortiert = [
		...bewohnbar.filter((eintrag) => eintrag.dataValues.OwnerCharacterId === characterId),
		...bewohnbar.filter((eintrag) => eintrag.dataValues.OwnerCharacterId !== characterId)
	];

	for (const eintrag of sortiert) {
		const platz: number | null = await buildingService.freierWohnraum(eintrag.dataValues.id);
		if (platz !== null && platz > 0) return eintrag.dataValues.id;
	}
	return undefined;
}

/**
 * Wen ein NPC umwirbt.
 *
 * Der, der ihn am meisten mag — und nicht der, den er am meisten mag: Wer heiratet, muss
 * gewollt sein. Dieselbe Richtung wie bei der Eheprüfung in 4.4.
 */
async function naechsterPartner(
	werte: { id: string; gender: string; RegionId: string; birthTick: number },
	tick: number
): Promise<string | undefined> {
	const kandidaten = await Character.findAll({
		where: {
			deathTick: null,
			RegionId: werte.RegionId,
			spouseId: null,
			gender: { [Op.ne]: werte.gender },
			id: { [Op.ne]: werte.id },
			// Volljährig — dieselbe Grenze, die `court()` seit Punkt 78 selbst zieht. Hier
			// stand die Tickzahl je Spieljahr als 50 ausgeschrieben; sie hat einen Namen.
			birthTick: { [Op.lte]: tick - yearsToTicks(AGE_OF_MAJORITY) }
		}
	});

	let bester: string | undefined;
	let höchste = -Infinity;
	for (const kandidat of kandidaten) {
		const stand = await relationshipService.getAffection(kandidat.dataValues.id, werte.id, tick);
		// Verwandte scheiden aus, bevor überhaupt geworben wird — sonst verbrauchte ein
		// NPC seine Punkte an einer Ehe, die die Prüfung ohnehin abweist.
		if (stand.kinship !== 'NONE') continue;

		if (stand.affection > höchste) {
			höchste = stand.affection;
			bester = kandidat.dataValues.id;
		}
	}
	return bester;
}

/** Wie viel von einer Ware im Vorrat liegt. */
function menge(vorrat: { itemId: string; quantity: number }[], itemId: string): number {
	return vorrat.find((posten) => posten.itemId === itemId)?.quantity ?? 0;
}

// --- Die fünfte Stufe: etwas Eigenes (4.13) -------------------------------------------

/**
 * Welche Werkstatt in dieser Stadt fehlt — und was sie kostet.
 *
 * **Gebaut wird, was es noch nicht gibt.** Ein NPC, der die vierte Bäckerei danebenstellt,
 * ruiniert sich und den Markt; einer, der die erste Zimmerei baut, versorgt eine Stadt,
 * die auf Bretter wartet. Damit ergibt sich die Vielfalt der Berufe von selbst, ohne dass
 * jemand eine Quote pflegen müsste.
 *
 * **Und unter dem, was fehlt, gewinnt das eigene Handwerk** (5.19). Wer sein Leben lang
 * gebacken hat, baut ein Backhaus und keine Schmiede — auch wenn die Schmiede zehn Münzen
 * billiger wäre. Das ist zugleich die wirtschaftlich richtige Wahl: Können geht in Ertrag
 * ein (`yieldOf`), ein Meister holt aus derselben Werkstatt mehr heraus als ein Anfänger.
 *
 * Vorher entschied allein der Preis. Das machte die Reihenfolge der Berufe zur Folge
 * einer Preisliste: Nach der Zimmerei (180) kam die Schneiderei (190), dann erst die
 * Mühle (200) und das Backhaus (220) — eine Stadt nähte eher Kleider, als dass sie Brot
 * buk, und niemand konnte sagen warum.
 *
 * Bei gleichem Können bleibt der Preis der Ausschlag: Wer wenig hat, fängt klein an.
 *
 * **Und „es gibt schon eine" meint eine in Bürgerhand** (5.65, Punkt 86). Bis dahin zählte
 * jedes Haus der Stadt mit — auch die **städtische Schmiede**, die der Weltaufbau setzt.
 * Damit war optionId 2 auf ewig aus dem Kandidatenfeld, und daran hing mehr als ein Beruf:
 *
 * - Die Schmiede ist das **einzige Rezept dieser Welt, das `IRON` erzeugt**.
 * - Die städtische stellt nichts her: NPCs verarbeiten nur im eigenen Betrieb.
 * - `materialFor` verlangt für jede Werkstatt außer Zimmerei, Steinmetzhütte und Schmiede
 *   `PLANK + BLOCK + IRON`.
 *
 * Also blieb `workshopMaterialMissing` für Mühle, Bäckerei, Schneiderei und
 * Alchemistenküche für immer wahr, `workshopMaterialPrice` für immer `null`, und `BUILD`
 * war gesperrt. Grünau konnte aus eigener Kraft **niemals** ein Backhaus bekommen — nicht
 * aus Geldmangel und nicht mangels Können, sondern weil eine Zutat des Bauwerks nirgends
 * entstand. Im Messlauf über 600 Ticks entstanden zwei Bauten: Zimmerei und
 * Steinmetzhütte, genau die beiden, die kein Material verlangen.
 *
 * Dass die Stadt eine Schmiede unterhält, heißt nicht, dass niemand sonst schmieden darf.
 *
 * **Das gilt auch für Heimgefallenes** (Punkt 89): Ein Betrieb, der der Stadt aus einem
 * erbenlosen Nachlass zufiel, wird von niemandem geführt und versorgt darum niemanden. Er
 * gibt das Handwerk wieder frei. Zwischen Heimfall und Zuschlag kann deshalb einer neben
 * das Versteigerte bauen — das ist der Preis dafür, dass ein unverkäuflicher Nachlass ein
 * Handwerk nicht für alle Zeit blockiert, und die Versteigerung läuft ohnehin im selben
 * Takt an.
 */
export async function fehlendeWerkstatt(
	haeuser: Haus[],
	characterId?: string,
	regionId?: string,
	/** Aus der Lageaufnahme gereicht; ohne wird hier selbst nachgeschlagen. */
	nachschlag?: Nachschlag
): Promise<{ optionId: number; price: number } | undefined> {
	const vorhanden = haeuser.filter((haus) => haus.ownerType === 'CHARACTER');

	const handwerke = buildingService
		.getBuildingOptions()
		.filter((vorlage) => vorlage.type === 'CRAFT');
	const kandidaten = handwerke.filter(
		(vorlage) => !vorhanden.some((haus) => haus.optionId === vorlage.optionId)
	);

	// **Und was knapp ist, steht wieder zur Wahl** (5.95, Punkt 89). Bis hierher endete
	// die Kandidatur an dem Filter darüber: Ein Handwerk, das einmal stand, war für immer
	// vergeben — die Zahl der Betriebe war eine Konstante der Vorlagenliste und keine
	// Größe der Wirtschaft. Eine Bäckerei versorgt aber keine zwanzig Menschen: Im Lauf
	// über 2000 Ticks buk die eine, die entstand, sieben Laibe, während die Stadt tausend
	// gebraucht hätte, und dreiunddreißig verhungerten neben ihr.
	//
	// **Gefragt wird immer, nicht erst, wenn alles steht.** Der erste Anlauf prüfte die
	// Knappheit nur, wenn jedes Handwerk schon vergeben war — und solange irgendeines
	// fehlte, etwa die Alchemistenküche, kam die zweite Bäckerei nie zur Wahl. Eine Stadt
	// verhungert nicht langsamer, weil ihr noch ein Tränkebrauer fehlt. Teuer wird es
	// trotzdem nur, wo ein Nahrungsbetrieb steht (Punkt 67, siehe `knappeHandwerke`).
	//
	// **Gefragt wird seit 5.98 auch nach dem, was noch fehlt** (Punkt 115): Die Knappheit
	// ordnet die Wahl, und dafür muss sie auch das Backhaus kennen, das es noch gar nicht
	// gibt.
	const knapp: BuildingTemplate[] = regionId
		? await supplyService.knappeHandwerke(handwerke, vorhanden, regionId)
		: [];
	for (const vorlage of knapp) {
		if (!kandidaten.includes(vorlage)) kandidaten.push(vorlage);
	}

	const bewertet: {
		optionId: number;
		price: number;
		knapp: boolean;
		koennen: number;
		bedarf: MaterialNeed[];
	}[] = [];
	for (const vorlage of kandidaten) {
		bewertet.push({
			optionId: vorlage.optionId,
			price: levelOf(vorlage, 1).price,
			knapp: knapp.includes(vorlage),
			// Ohne Person oder ohne Fertigkeit in der Vorlage zählt nur der Preis — dann
			// verhält sich die Wahl wie vor 5.19.
			koennen:
				characterId && vorlage.skill
					? await (nachschlag?.koennen(vorlage.skill) ??
							skillService.getLevel(characterId, vorlage.skill))
					: 0,
			// Was der Bau verlangt — leer bei denen, die ihr Material selbst herstellen.
			// Dieselbe Ausnahme wie in `build`, aus derselben Quelle.
			bedarf: vorlage.recipes?.some((rezept) => producesBuildingMaterial(rezept.outputItemId))
				? []
				: materialFor(levelOf(vorlage, 1).price, vorlage.type)
		});
	}

	// **Was die Stadt braucht, vor dem, was er kann** (5.98, Punkt 115). Bis hierher
	// entschied das Können zuerst: Wer Holz bearbeiten konnte, stellte die siebte Zimmerei
	// neben sechs, deren Bretter auf Halde lagen, während die Stadt verhungerte. Das Können
	// ordnet weiterhin — unter dem Knappen und unter dem Übrigen.
	bewertet.sort(
		(a, b) => Number(b.knapp) - Number(a.knapp) || b.koennen - a.koennen || a.price - b.price
	);
	const beste = bewertet[0];

	// **Ein Vorschlag, den niemand bauen kann, ist keiner** (5.87, Punkt 110).
	//
	// Bis hierher endete die Wahl hier, und das war die Sperre der ganzen Wirtschaft: Die
	// Steinmetzhütte verlangt `MINING` und kostet 200, die Schneiderei `TAILORING` und
	// 190. Wer beides nicht gelernt hat — und das ist fast jeder, sobald die Zimmerei
	// vergeben ist —, bekam die zehn Münzen billigere vorgeschlagen. Die braucht Quader,
	// Quader gibt es nur aus einer Steinmetzhütte, und so baute niemand die eine
	// Werkstatt, an der jede andere hängt. Ob eine Stadt je ein Handwerk lernte, entschied
	// der Zufall des Zuzugs.
	//
	// **Gefragt wird erst, wenn es nötig ist** (Punkt 67): Steht ohnehin eine der drei
	// Werkstätten vorn, die kein Material verlangen, kostet das hier keine einzige
	// Abfrage.
	if (!beste || beste.bedarf.length === 0 || !characterId || !regionId) return beste;
	if (await beschaffbar(beste.bedarf, nachschlag ?? nachschlagFuer(characterId, regionId))) {
		return beste;
	}

	// Was ohne Material auskommt, rückt vor — in derselben Ordnung wie oben. Gibt es
	// nichts dergleichen, bleibt es beim ersten Vorschlag: Ein unerreichbares Ziel ist
	// immer noch ehrlicher als gar keines, und `GOAL_UNREACHABLE` sagt es beim Namen.
	return bewertet.find((kandidat) => kandidat.bedarf.length === 0) ?? beste;
}

/**
 * Eine offene Stelle in einem Betrieb, dessen Ware die Stadt nicht satt bekommt (5.99,
 * Punkt 115).
 *
 * **Dieselbe Knappheit wie bei der Werkstattwahl** (`knappeHandwerke`): gegessen oder
 * verarbeitet, und weniger da, als gebraucht wird. Nur ohne den Schutz gegen die Herde —
 * ein Rohbau desselben Handwerks ist eine Antwort auf die Frage „wer baut die nächste
 * Bäckerei", nicht auf „wer arbeitet in der, die steht".
 *
 * **Und nur, wenn der Arbeitgeber zahlen kann** (`canCarryNewHand`): Wer wechselt, gibt
 * eine Stelle auf. In einen Betrieb, der ihn nicht bezahlt, wechselt keiner.
 *
 * `undefined` auch dann, wenn seine jetzige Stelle schon in einem knappen Betrieb ist —
 * sonst pendelte er zwischen zweien.
 */
async function stelleImKnappenBetrieb(
	regionId: string,
	haeuser: Haus[],
	jetzige: { buildingId: string } | undefined,
	nachschlag: Nachschlag
): Promise<{ buildingId: string } | undefined> {
	const handwerke = buildingService
		.getBuildingOptions()
		.filter((vorlage) => vorlage.type === 'CRAFT');
	// Erst, was ohne Knappheitsfrage geht: Gibt es überhaupt eine Handwerksstelle, die den
	// Wechsel lohnt? Meistens nicht, und dann kostet die Frage nichts weiter (Punkt 67).
	const stellen = (await nachschlag.offeneStellen()).filter(
		(angebot) =>
			angebot.buildingId !== jetzige?.buildingId &&
			isWorthTaking(angebot.wage, TAGELOHN) &&
			canCarryNewHand(angebot.employerMoney, angebot.wage) &&
			handwerke.some((vorlage) => vorlage.optionId === angebot.optionId)
	);
	if (stellen.length === 0) return undefined;

	const fertige = haeuser.filter(
		(haus) => haus.ownerType === 'CHARACTER' && !haus.underConstruction
	);
	const knapp = await supplyService.knappeHandwerke(handwerke, fertige, regionId);
	if (knapp.length === 0) return undefined;

	if (jetzige) {
		const jetzigesHaus = haeuser.find((haus) => haus.id === jetzige.buildingId);
		if (jetzigesHaus && knapp.some((vorlage) => vorlage.optionId === jetzigesHaus.optionId)) {
			return undefined;
		}
	}
	return stellen.find((angebot) => knapp.some((vorlage) => vorlage.optionId === angebot.optionId));
}

/**
 * Ist das Baumaterial zu haben — aus eigenem Besitz oder vom Markt?
 *
 * Dieselbe Frage, die der NPC beim Bauen wirklich stellt: Er nimmt, was ihm gehört
 * (`getOwnedStock`, 5.25), und kauft den Rest beim billigsten Anbieter. Deshalb zählt
 * beides zusammen und nicht nur das eine.
 */
async function beschaffbar(bedarf: MaterialNeed[], nachschlag: Nachschlag): Promise<boolean> {
	const vorrat = await nachschlag.besitz();
	for (const posten of bedarf) {
		const fehlt: number = posten.quantity - (vorrat.get(posten.itemId) ?? 0);
		if (fehlt <= 0) continue;
		const angebot = await nachschlag.billigstes(posten.itemId);
		if (!angebot || angebot.quantity < fehlt) return false;
	}
	return true;
}

/**
 * Was er verkaufen könnte — aus dem Betriebslager **und aus dem eigenen Inventar**.
 *
 * Das Inventar muss mitzählen, weil `craft` das Erzeugnis dorthin legt: Wer selbst an der
 * Werkbank steht, trägt es nach Hause. Zum Verkauf im eigenen Laden muss es aber im Lager
 * liegen — deshalb wandert es beim Aushängen zuerst dorthin. Ohne diesen Umweg stellte
 * ein NPC her und her, und nichts käme je an ein Preisschild; genau das zeigte der
 * Selbsterhaltungstest.
 */
async function unverkauftes(
	werkstatt: { id: string; optionId: number },
	inventar: { itemId: string; quantity: number }[],
	behalten: { itemId: string; quantity: number }[] = []
): Promise<{ itemId: string; quantity: number; inInventory: number } | undefined> {
	const erzeugnisse: string[] = (
		buildingService.getBuildingOption(werkstatt.optionId)?.recipes ?? []
	).map((rezept) => rezept.outputItemId);
	if (erzeugnisse.length === 0) return undefined;

	const lager = await tradeService.getBuildingStock(werkstatt.id);

	// **Kein Blick auf bestehende Angebote mehr.** Bis 5.18 wurde übersprungen, wofür schon
	// ein Schild hing — mit der Folge, dass ein liegengebliebenes Angebot den Nachschub für
	// immer sperrte: Die Zimmerei des Messlaufs stellte 1233 Durchgänge lang Bretter her,
	// von denen die Stadt nie mehr als das erste Schild zu sehen bekam.
	//
	// Nötig ist die Sperre auch nicht: `placeOffer` nimmt die Ware aus Lager und Inventar
	// ins Angebot hinein. Wer alles ausgehängt hat, hat nichts mehr übrig und kommt von
	// selbst nicht wieder her — bis er Neues herstellt. Und gleiche Ware zu gleichem Preis
	// stockt das bestehende Schild auf, statt danebenzuhängen.
	for (const itemId of erzeugnisse) {
		const imLager: number = lager.find((posten) => posten.itemId === itemId)?.quantity ?? 0;
		const imInventar: number = inventar.find((posten) => posten.itemId === itemId)?.quantity ?? 0;
		const bleibt: number = behalten
			.filter((posten) => posten.itemId === itemId)
			.reduce((summe, posten) => summe + posten.quantity, 0);
		const verkaeuflich: number = imLager + imInventar - bleibt;
		if (verkaeuflich > 0) {
			// Aus dem Lager zuerst; aus der Kammer nur, was darüber hinaus fehlt.
			return {
				itemId,
				quantity: verkaeuflich,
				inInventory: Math.max(0, Math.min(imInventar, verkaeuflich - imLager))
			};
		}
	}
	return undefined;
}

/**
 * Wie viel vom Erzeugnis eines Betriebs in der Stadt zu haben ist — am Schild und im Lager.
 * Stellt er mehreres her, zählt das knappste.
 */
async function inDerStadt(werkstatt: { optionId: number }, regionId: string): Promise<number> {
	const rezepte = buildingService.getBuildingOption(werkstatt.optionId)?.recipes ?? [];
	let wenigstes: number = Infinity;
	for (const rezept of rezepte) {
		wenigstes = Math.min(
			wenigstes,
			await supplyService.warenbestand(regionId, rezept.outputItemId)
		);
	}
	return wenigstes;
}

/**
 * In welchem seiner Betriebe einer heute arbeitet (0.14.1) — siehe `workshop.logic.ts`.
 * Wer höchstens einen hat, kostet keine Abfrage (Punkt 67).
 */
async function heutigerBetrieb<
	T extends { id: string; optionId: number; underConstruction: boolean }
>(
	werkstaetten: readonly T[],
	inventar: { itemId: string; quantity: number }[],
	regionId: string,
	nachschlag: Nachschlag
): Promise<T | undefined> {
	if (werkstaetten.length <= 1) return werkstaetten[0];

	const wahl: WorkshopOption[] = [];
	for (const haus of werkstaetten) {
		const baustelle: boolean = isUnderConstruction(haus);
		const kann: boolean =
			!baustelle && (await machbar(nachschlag.besitz, haus, regionId)) !== undefined;
		const zutat = baustelle || kann ? undefined : await fehlendeRezeptZutat(haus, inventar);
		wahl.push({
			id: haus.id,
			underConstruction: baustelle,
			hasStock: !baustelle && (await unverkauftes(haus, [])) !== undefined,
			workable:
				kann || (zutat !== undefined && (await nachschlag.billigstes(zutat.itemId)) !== undefined),
			available: await inDerStadt(haus, regionId)
		});
	}
	const gewaehlt: string | undefined = chooseWorkshop(wahl);
	return werkstaetten.find((haus) => haus.id === gewaehlt);
}

/**
 * Was einer besitzt (`getOwnedStock`), erst auf Nachfrage geholt.
 */
type Besitz = () => Promise<Map<string, number>>;

/**
 * **Was eine Lageaufnahme nachschlägt — je einmal, gleich wie oft gefragt wird** (Punkt 67).
 *
 * Bis hierher holten die Helfer es je für sich. Den eigenen Besitz fünfmal — für Haus,
 * Ausbau und Werkstatt, für den Marktüberschuss und die Werkbank —, jedes Mal Inventar,
 * eigene Häuser, deren Lager und die Weltzeit dazu. Und den Markt für jede Ware einzeln:
 * Brot, Gewand, Trank, drei Baustoffe, eine Zutat, je mit den Häusern der Stadt und der
 * Aufbereitung. Gemessen waren das über 200 Abfragen je Tick für neun Einwohner, alle mit
 * demselben Ergebnis.
 *
 * **Ein Parameter, kein Zwischenspeicher** — wie `haeuserDerStadt`: Er lebt genau so lange
 * wie eine Aufnahme, und innerhalb einer Aufnahme handelt niemand. Geholt wird erst, wenn
 * jemand fragt: Wer nichts bauen will, braucht seinen Besitz nicht zu kennen.
 */
interface Nachschlag {
	besitz: Besitz;
	/** Das billigste Angebot dieser Ware in der Stadt, das nicht von ihm selbst stammt. */
	billigstes: (itemId: string) => Promise<tradeService.OfferOnList | undefined>;
	/** Die offenen Stellen der Stadt, wie er sie sieht (`getOpenJobs`). */
	offeneStellen: () => Promise<Awaited<ReturnType<typeof employmentService.getOpenJobs>>>;
	/** Seine Stufe in einer Fertigkeit (`getLevel`). */
	koennen: (fertigkeit: SkillType) => Promise<number>;
	/**
	 * **Woher er eine fehlende Ware bekommt** (0.14.2): zuerst aus dem eigenen Angebot, dann
	 * vom billigsten fremden. Die eigene Ware kostet ihn nichts — er nimmt sein Schild ab.
	 */
	baustoff: (itemId: string) => Promise<Bezugsquelle | undefined>;
}

/** Ein Angebot, aus dem er kauft — oder sein eigenes, das er zurücknimmt. */
type Bezugsquelle = { id: string; quantity: number; pricePerUnit: number; sellerId: string };

function nachschlagFuer(
	characterId: string,
	regionId: string,
	/** Die Häuser der Stadt, wenn sie schon geholt sind. */
	haeuser?: Haus[],
	/** Der Tick des Takts — sonst wird die Weltzeit nachgeschlagen. */
	tick?: number
): Nachschlag {
	let besitz: Promise<Map<string, number>> | undefined;
	let angebote: Promise<Map<string, tradeService.OfferOnList>> | undefined;
	let stellen: ReturnType<Nachschlag['offeneStellen']> | undefined;
	let stufen: Promise<Map<SkillType, number>> | undefined;
	let eigene: Promise<Map<string, Bezugsquelle>> | undefined;
	const billigstes = async (itemId: string) =>
		(await (angebote ??= tradeService.cheapestOffers(regionId, characterId))).get(itemId);
	return {
		besitz: () => (besitz ??= tradeService.getOwnedStock(characterId, tick)),
		billigstes,
		baustoff: async (itemId) => {
			// Hedwig aus Grünau bot 266 Quader an und fand für ihren Ausbau keine acht: Die
			// Suche überging eigene Angebote, und sie saß mit 300 Münzen fest.
			eigene ??= ShopOffer.findAll({ where: { SellerCharacterId: characterId } }).then(
				(liste) =>
					new Map(
						liste.map((zeile) => [
							zeile.dataValues.itemId,
							{
								id: zeile.dataValues.id,
								quantity: zeile.dataValues.quantity,
								pricePerUnit: 0,
								sellerId: characterId
							}
						])
					)
			);
			return (await eigene).get(itemId) ?? (await billigstes(itemId));
		},
		offeneStellen: () =>
			(stellen ??= employmentService.getOpenJobs(regionId, characterId, haeuser)),
		koennen: async (fertigkeit) =>
			(await (stufen ??= skillService.getLevels(characterId))).get(fertigkeit) ?? 0
	};
}

/** Der Marktplatz der Stadt — der einzige Laden, der niemandem gehört. */
function marktplatzIn(haeuser: Haus[]): string | undefined {
	return haeuser.find((haus) => haus.optionId === tradeService.MARKET_OPTION_ID)?.id;
}

/**
 * Was einer entbehren kann — und am Marktplatz anbietet.
 *
 * **Der zweite Verkaufsweg** (5.18). Bis dahin hängte nur aus, wer einen Betrieb hatte,
 * und nur dessen Erzeugnisse: Ein Pächter mit dreißig Getreide im Inventar bot nichts
 * an, obwohl der Müller nebenan darauf wartete. Damit brach jede Kette an der Stelle ab,
 * an der die Ware den Besitzer hätte wechseln müssen.
 *
 * Der Marktplatz kostet Standgeld und ist trotzdem der richtige Ort dafür: Er ist der
 * einzige, der niemandem gehört.
 *
 * **Behalten wird, was man braucht** — und nur das:
 *
 * - **Essen** bis zu einem Wochenvorrat. Wer sein letztes Brot verkauft, verhungert am
 *   eigenen Geschäftssinn.
 * - **Zutaten des eigenen Betriebs.** Sie sind kein Überschuss, sondern Vorprodukt; wer
 *   sie verkauft, steht morgen vor der leeren Werkbank.
 * - **Baumaterial**, solange ein Bau ansteht. Dasselbe Argument, nur für den Hausbau.
 *
 * **Und gezählt wird alles, was ihm gehört** (5.67) — Inventar wie Gebäudelager. Bis
 * hierher las diese Stelle nur das Inventar, und damit war die Ernte unverkäuflich: Sie
 * liegt seit 5.25 auf dem Hof. Was daraus wurde, stand im Messlauf als Zahl da — 3082
 * Stämme in einem Hof, deren Besitzer keine Werkstatt mehr hatte und deshalb keinen
 * einzigen davon zu Geld machen konnte.
 *
 * **Wie viel Zutat einer behält, sagt sein Kraftvorrat.** Eine Portion je Rezept wäre zu
 * wenig — dann verkaufte ein Zimmermann sein Holz bis auf zwei Stämme und stünde nach
 * einem Durchgang wieder ohne da. Der Deckel des Aktionsbudgets ist das ehrliche Maß:
 * Mehr als `MAX_ACTION_POINTS` Durchgänge kann niemand hintereinander schaffen, ehe er
 * warten muss. Was darüber hinaus im Lager liegt, kann er in absehbarer Zeit nicht
 * verarbeiten — und Rohstoff, den man nicht verarbeitet, gehört auf den Markt, wo ihn
 * einer braucht.
 */
async function marktUeberschuss(
	besitz: Besitz,
	werkstaetten: readonly { id: string; optionId: number }[],
	materialBedarf: { itemId: string; quantity: number }[]
): Promise<{ itemId: string; quantity: number } | undefined> {
	// **Den einen Trank, den er sich auf Vorrat gekauft hat, behält er** (0.14.1). Er galt als
	// übrig und hing im nächsten Tick wieder am Markt, worauf der Nächste ihn kaufte — und er
	// selbst einen neuen. In einer frischen Welt waren das 377 Käufe in 300 Ticks, und
	// hergestellt wurde derweil halb so viel. Dieselbe Falle wie beim Ausbaumaterial (Punkt 128).
	const behalten = new Map<string, number>([['TONIC', 1]]);

	for (const posten of materialBedarf) {
		behalten.set(posten.itemId, (behalten.get(posten.itemId) ?? 0) + posten.quantity);
	}
	for (const werkstatt of werkstaetten) {
		for (const rezept of buildingService.getBuildingOption(werkstatt.optionId)?.recipes ?? []) {
			// So viele Durchgänge, wie ein voller Kraftvorrat trägt — siehe oben.
			const durchgaenge: number = Math.max(
				1,
				Math.floor(MAX_ACTION_POINTS / Math.max(1, rezept.actionPointCost))
			);
			for (const zutat of rezept.input) {
				behalten.set(
					zutat.itemId,
					Math.max(behalten.get(zutat.itemId) ?? 0, zutat.quantity * durchgaenge)
				);
			}
		}
	}

	for (const [itemId, menge] of await besitz()) {
		const vorlage = getItemTemplate(itemId);
		if (!vorlage) continue;

		const noetig: number = (behalten.get(itemId) ?? 0) + (vorlage.nourishment ? EIGENER_VORRAT : 0);
		const uebrig: number = menge - noetig;
		if (uebrig > 0) return { itemId, quantity: uebrig };
	}
	return undefined;
}

/**
 * Reichen die Zutaten für einen Durchgang?
 *
 * Gezählt wird beides — Betriebslager und eigenes Inventar —, weil `craft` seit 4.10 auch
 * beides verbraucht. Ein NPC, der sein Holz eingelagert hat und dann nicht sägen dürfte,
 * stünde vor demselben Rätsel wie ein Spieler vor der Umstellung.
 */
async function machbar(
	besitz: Besitz,
	werkstatt: { id: string; optionId: number },
	regionId: string
): Promise<string | undefined> {
	const rezepte = buildingService.getBuildingOption(werkstatt.optionId)?.recipes ?? [];
	if (rezepte.length === 0) return undefined;

	// **Alles, was ihm gehört** (5.25, Punkt 72) — Inventar und alle seine Häuser. Wer sein
	// Holz auf dem Hof hat, kann in seiner Zimmerei trotzdem sägen.
	const vorrat = await besitz();

	const moeglich: string[] = rezepte
		.filter((rezept) =>
			rezept.input.every((zutat) => (vorrat.get(zutat.itemId) ?? 0) >= zutat.quantity)
		)
		.map((rezept) => rezept.outputItemId);
	// Nur die Alchemistenküche hat zwei Rezepte — alle anderen kostet die Wahl keine Abfrage.
	if (moeglich.length <= 1) return moeglich[0];

	const bestand = await Promise.all(
		moeglich.map((itemId) => supplyService.warenbestand(regionId, itemId))
	);
	return moeglich[bestand.indexOf(Math.min(...bestand))];
}

/**
 * Die Vorlage, aus der ein NPC sein Zuhause baut.
 *
 * Die kleinste Stufe des Wohnhauses — eine Kate mit vier Plätzen. Wer mehr Kinder will,
 * baut später aus; das kann heute noch niemand, und es steht als Punkt 30 auf der Liste.
 */
const WOHNHAUS_OPTION_ID = 1;

/**
 * Was an Baumaterial fehlt — die erste Ware, an der es hakt, **mit der Fehlmenge**.
 *
 * Die Menge muss mit: Ein NPC, der Stück für Stück kauft, braucht vier Ticks für vier
 * Bretter und steht so lange auf einem leeren Bauplatz. Wer bauen will, kauft, was fehlt.
 */
/**
 * Was dem eigenen Betrieb zum nächsten Durchgang fehlt.
 *
 * **Das erste Rezept, dem am wenigsten fehlt** — nicht irgendeines. Die Alchemistenküche
 * kennt zwei, und wer sich am unerreichbaren festbeißt, kauft nie das, was ihn wirklich
 * weiterbrächte. Gezählt wird über Betriebslager und Inventar zusammen, wie in
 * `kannHerstellen`: Wo die Ware liegt, ist eine Frage der Buchung und keine des Könnens.
 */
async function fehlendeRezeptZutat(
	werkstatt: { id: string; optionId: number },
	inventar: { itemId: string; quantity: number }[]
): Promise<{ itemId: string; quantity: number; perCycle: number } | undefined> {
	const rezepte = buildingService.getBuildingOption(werkstatt.optionId)?.recipes ?? [];
	if (rezepte.length === 0) return undefined;

	const vorrat = new Map<string, number>();
	for (const posten of await tradeService.getBuildingStock(werkstatt.id)) {
		vorrat.set(posten.itemId, posten.quantity);
	}
	for (const posten of inventar) {
		vorrat.set(posten.itemId, (vorrat.get(posten.itemId) ?? 0) + posten.quantity);
	}

	let beste: { itemId: string; quantity: number; perCycle: number } | undefined;
	for (const rezept of rezepte) {
		for (const zutat of rezept.input) {
			const fehlt: number = zutat.quantity - (vorrat.get(zutat.itemId) ?? 0);
			if (fehlt <= 0) continue;
			if (!beste || fehlt < beste.quantity)
				beste = { itemId: zutat.itemId, quantity: fehlt, perCycle: zutat.quantity };
		}
	}
	return beste;
}

/**
 * **Kann er eine Werkstatt bauen?** Dieselbe Frage wie `werkstattErreichbar` in `npc.logic`,
 * für die Versteigerung gestellt, der der Zustand eines NPCs fehlt (0.8.0, Punkt 87): Es
 * fehlt ein Handwerk, und sein Material liegt bei ihm oder am Markt.
 */
export async function werkstattErreichbarFuer(
	characterId: string,
	regionId: string
): Promise<boolean> {
	const haeuser = await buildingService.getBuildingsInRegion(regionId);
	const luecke = await fehlendeWerkstatt(haeuser, characterId, regionId);
	if (!luecke) return false;

	const vorlage = buildingService.getBuildingOption(luecke.optionId);
	if (!vorlage) return false;
	const bedarf: MaterialNeed[] = vorlage.recipes?.some((rezept) =>
		producesBuildingMaterial(rezept.outputItemId)
	)
		? []
		: materialFor(levelOf(vorlage, 1).price, vorlage.type);

	const fehlt = await fehlendesMaterial(() => tradeService.getOwnedStock(characterId), bedarf);
	return !fehlt || (await tradeService.cheapestOffer(regionId, fehlt.itemId)) !== undefined;
}

/**
 * **Was sich pfänden ließe** (0.8.6): jedes Grundstück zum Grundstückspreis, dazu jedes fertige
 * Gebäude zum Preis seiner Stufe. Ein Rohbau zählt nur als Boden — halb gebaut ist kein Pfand,
 * das ein Verleiher nehmen würde. Auch das Wohnhaus zählt (entschieden am 08.11.2026: wer es
 * verliert, lebt wieder in der Unterkunft).
 */
function pfandwert(
	grundstuecke: number,
	gebaeude: { optionId: number; level: number; underConstruction: boolean }[]
): number {
	let wert: number = grundstuecke * PLOT_PRICE;
	for (const haus of gebaeude) {
		if (isUnderConstruction(haus)) continue;
		const vorlage = buildingService.getBuildingOption(haus.optionId);
		if (vorlage) wert += levelOf(vorlage, haus.level).price;
	}
	return wert;
}

/** Der Pfandwert eines anderen — des Arbeitgebers, der nicht zahlen konnte (0.8.6). */
async function pfandwertVon(characterId: string, tick: number): Promise<number> {
	const grundstuecke = await plotService.getPlotsOfCharacter(characterId);
	const gebaeude = await buildingService.getBuildingsOfCharacter(characterId, tick);
	return pfandwert(grundstuecke.length, gebaeude);
}

/**
 * Wofür ihm in diesem Zug Geld fehlte (0.8.6) — oder seinem Arbeitgeber.
 *
 * **Zwei Fälle, die eine Leihstube lösen könnte.** Der eine spart auf etwas Bezifferbares
 * (`savingsGoal`) und hat nicht genug über der Rücklage. Der andere ging zur Arbeit, und der
 * Betrieb konnte nicht zahlen — dann zählt der Arbeitgeber, mit dem Lohn als Lücke und
 * seinem Pfand. Kostet nur dort eine Abfrage, wo ein Lohn ausfiel.
 */
async function kreditbedarf(
	lage: NonNullable<Awaited<ReturnType<typeof lageAufnehmen>>>,
	ergebnis: Ausgang,
	tick: number
): Promise<Ausgang['credit']> {
	if (ergebnis.failure?.startsWith('EMPLOYER_BROKE') && lage.employerBuildingId) {
		const betrieb = await Building.findByPk(lage.employerBuildingId, {
			attributes: ['OwnerCharacterId']
		});
		const inhaber: string | null | undefined = betrieb?.dataValues.OwnerCharacterId;
		// Ein städtischer Betrieb leiht nicht bei einer Leihstube.
		if (!inhaber) return undefined;
		return {
			art: `Lohn: ${lage.employerName ?? 'Betrieb'}`,
			luecke: Math.max(1, lage.employerWage ?? 1),
			pfandwert: await pfandwertVon(inhaber, tick)
		};
	}

	const ziel = savingsGoal(lage.state);
	if (!ziel) return undefined;
	const uebrig: number =
		lage.state.money - desiredReserve(lage.state.personality, lage.state.foodPrice);
	if (uebrig >= ziel.preis) return undefined;
	return { art: ziel.art, luecke: ziel.preis - Math.max(0, uebrig), pfandwert: lage.pfandwert };
}

/**
 * **Welcher zweite Betrieb in Frage käme** (0.15.0) — gesammelt für `chooseSecondWorkshop`.
 *
 * Gefragt wird nur nach Handwerken, deren Ware knapp ist; alle anderen kosten keine Abfrage
 * nach ihren Zutaten.
 */
async function zweiterBetrieb(
	haeuser: Haus[],
	regionId: string,
	nachschlag: Nachschlag,
	tick?: number
): Promise<{ optionId: number; price: number } | undefined> {
	const { erwachsene, handwerke } = await handwerksLage(regionId, tick);
	const optionen: SecondWorkshopOption[] = [];
	for (const { vorlage, bestand, zutat } of handwerke) {
		optionen.push({
			optionId: vorlage.optionId,
			price: levelOf(vorlage, 1).price,
			stock: bestand,
			inputStock: zutat.stock,
			inputPerCycle: zutat.perCycle,
			skill: vorlage.skill ? await nachschlag.koennen(vorlage.skill) : 0,
			// Aus den Häusern dieser Lageaufnahme, nicht aus dem Zwischenspeicher: Wer im selben
			// Tick zu bauen anfängt, soll den Nächsten schon abhalten.
			underConstruction: haeuser.some(
				(haus) => haus.optionId === vorlage.optionId && haus.underConstruction
			),
			existing: haeuser.filter(
				(haus) => haus.optionId === vorlage.optionId && haus.ownerType === 'CHARACTER'
			).length
		});
	}
	const wahl = chooseSecondWorkshop(optionen, erwachsene);
	return wahl ? { optionId: wahl.optionId, price: wahl.price } : undefined;
}

type Handwerkslage = {
	erwachsene: number;
	handwerke: {
		vorlage: BuildingTemplate;
		bestand: number;
		zutat: { stock: number; perCycle: number };
	}[];
};

/** Einmal je Tick und Stadt (0.15.0) — die Bestände ändern sich in einer Stunde kaum. */
let handwerksSpeicher: { schluessel: string; lage: Promise<Handwerkslage> } | undefined;

/**
 * **Was die Stadt an Handwerken knapp hat** — für alle Werkstattbesitzer derselbe Blick. Bis
 * dahin fragte ihn jeder für sich, und der Lauf wurde um ein Fünftel langsamer.
 */
function handwerksLage(regionId: string, tick?: number): Promise<Handwerkslage> {
	const schluessel: string = `${regionId}:${tick}`;
	if (tick !== undefined && handwerksSpeicher?.schluessel === schluessel) {
		return handwerksSpeicher.lage;
	}
	const lage = (async (): Promise<Handwerkslage> => {
		const handwerke: Handwerkslage['handwerke'] = [];
		for (const vorlage of buildingService.getBuildingOptions()) {
			const rezept = vorlage.type === 'CRAFT' ? vorlage.recipes?.[0] : undefined;
			if (!rezept || rezept.input.length === 0) continue;
			const bestand: number = await inDerStadt(vorlage, regionId);
			// Was nicht knapp ist, kostet keine Frage nach seinen Zutaten.
			if (bestand >= SECOND_WORKSHOP_BELOW) continue;

			// Die knappste Zutat, gemessen an dem, was ein Durchgang von ihr braucht.
			let zutat = { stock: Infinity, perCycle: 1 };
			for (const posten of rezept.input) {
				const da: number = await supplyService.warenbestand(regionId, posten.itemId);
				if (da / posten.quantity < zutat.stock / zutat.perCycle) {
					zutat = { stock: da, perCycle: posten.quantity };
				}
			}
			handwerke.push({ vorlage, bestand, zutat });
		}
		const jetzt: number = tick ?? (await worldService.currentTick());
		const erwachsene: number =
			handwerke.length === 0
				? 0
				: await Character.count({
						where: {
							RegionId: regionId,
							deathTick: null,
							birthTick: { [Op.lte]: jetzt - yearsToTicks(AGE_OF_MAJORITY) }
						}
					});
		return { erwachsene, handwerke };
	})();
	if (tick !== undefined) handwerksSpeicher = { schluessel, lage };
	return lage;
}

/** Was das Material für einen neuen Betrieb dieser Art noch kostet, über das Vorhandene hinaus. */
async function zweiterBetriebMaterial(
	optionId: number,
	besitz: Besitz,
	baustoff: Nachschlag['baustoff']
): Promise<number> {
	const vorlage = buildingService.getBuildingOption(optionId);
	if (!vorlage) return Infinity;
	const bedarf: MaterialNeed[] = vorlage.recipes?.some((rezept) =>
		producesBuildingMaterial(rezept.outputItemId)
	)
		? []
		: materialFor(levelOf(vorlage, 1).price, vorlage.type);
	return restkosten(besitz, baustoff, bedarf);
}

/**
 * **Lohnt einem Werkstattbesitzer ein Grundstück?** (0.15.0) Für die Versteigerung: Er bietet,
 * wenn ein zweiter Betrieb in Frage kommt und er ihn samt Boden bezahlen kann.
 */
export async function zweiterBetriebFuer(characterId: string, regionId: string): Promise<boolean> {
	const person = await Character.findByPk(characterId);
	if (!person || !isEnterprising(person.dataValues)) return false;
	const haeuser = await buildingService.getBuildingsInRegion(regionId);
	const nachschlag = nachschlagFuer(characterId, regionId, haeuser);
	const wahl = await zweiterBetrieb(haeuser, regionId, nachschlag);
	if (!wahl) return false;
	const brotpreis: number = getItemTemplate('BREAD')!.basePrice;
	const kosten: number =
		PLOT_PRICE +
		(await zweiterBetriebMaterial(wahl.optionId, nachschlag.besitz, nachschlag.baustoff));
	return person.dataValues.money - desiredReserve(person.dataValues, brotpreis) >= kosten;
}

/**
 * Was das noch fehlende Material zusammen kostet (0.14.2) — zu den Preisen am Markt, und wo
 * nichts angeboten wird, zum Katalogpreis. Eigene Angebote kosten nichts.
 */
async function restkosten(
	besitz: Besitz,
	baustoff: Nachschlag['baustoff'],
	bedarf: { itemId: string; quantity: number }[]
): Promise<number> {
	const vorrat = await besitz();
	let summe: number = 0;
	for (const posten of bedarf) {
		const fehlt: number = posten.quantity - (vorrat.get(posten.itemId) ?? 0);
		if (fehlt <= 0) continue;
		const quelle = await baustoff(posten.itemId);
		summe += fehlt * (quelle?.pricePerUnit ?? getItemTemplate(posten.itemId)?.basePrice ?? 0);
	}
	return summe;
}

async function fehlendesMaterial(
	besitz: Besitz,
	bedarf: { itemId: string; quantity: number }[]
): Promise<{ itemId: string; quantity: number } | undefined> {
	if (bedarf.length === 0) return undefined;

	// **Auch hier alles, was ihm gehört** (5.25): Bretter, die in seiner Zimmerei liegen,
	// sind zum Bauen genauso da wie die in seinem Inventar. Vorher zählte nur das Inventar —
	// und seit das Erzeugnis im Betrieb bleibt, wäre sie meist leer.
	const vorrat = await besitz();

	for (const posten of bedarf) {
		const da: number = vorrat.get(posten.itemId) ?? 0;
		if (da < posten.quantity) return { itemId: posten.itemId, quantity: posten.quantity - da };
	}
	return undefined;
}

/**
 * Hat er ein Kind unter zwölf oder ein Mündel, das hungert, und liegt in dessen Haushalt kein Brot
 * (0.6.0, Punkt 84)? Dann ist es an ihm, welches zu besorgen.
 *
 * Eine Abfrage für die meisten: Wer keine kleinen Kinder hat, ist nach ihr fertig.
 */
async function hungerndesKind(npcId: string, tick: number): Promise<boolean> {
	const kinder = await Character.findAll({
		where: {
			deathTick: null,
			[Op.or]: [
				{
					[Op.or]: [{ motherId: npcId }, { fatherId: npcId }],
					birthTick: { [Op.gt]: tick - yearsToTicks(AGE_OF_WORK) }
				},
				// **Wer eine Waise aufnimmt, sorgt für sie wie für ein eigenes Kind** (0.7.0), und
				// zwar bis zur Volljährigkeit; mit ihr endet die Vormundschaft von selbst.
				{ guardianId: npcId }
			]
		}
	});
	for (const kind of kinder) {
		const werte = kind.dataValues;
		const wesen = {
			courage: werte.courage,
			diligence: werte.diligence,
			greed: werte.greed,
			sociability: werte.sociability,
			ambition: werte.ambition,
			agreeableness: werte.agreeableness
		};
		if (needService.satietyOf(werte, tick) >= eatingThreshold(wesen)) continue;
		const eigenes = await Inventory.findOne({ where: { CharacterId: werte.id, itemId: 'BREAD' } });
		if ((eigenes?.dataValues.quantity ?? 0) > 0) continue;
		if ((await householdService.haushaltVon(werte, tick)).brot === 0) return true;
	}
	return false;
}
