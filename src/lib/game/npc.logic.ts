import { votingDelay } from '$lib/game/election.logic';
import { COURT_ACTION_POINT_COST } from '$lib/game/family.logic';
import type { Personality } from '$lib/game/personality.logic';
import { SATIETY_COMFORTABLE, SATIETY_WEAKENED } from '$lib/game/need.logic';
import { RENOVATION_ACTION_POINT_COST } from '$lib/game/building.logic';
import { REPAIR_ACTION_POINT_COST } from '$lib/game/buildingAction.logic';

/**
 * Was ein NPC als Nächstes tut.
 *
 * **Eine gewichtete Entscheidung, keine Regel je Lage.** Das ist der ganze Zweck der
 * Persönlichkeitsachsen aus 4.4a: Eine neue Handlung braucht neue Gewichte, nicht eine
 * neue Verzweigung über jeden denkbaren Charakterzug.
 *
 * **NPCs kommen so oft zum Zug wie Spielercharaktere.** Sie haben dasselbe
 * Aktionsbudget, dieselben Kosten und dieselben Regeln — deshalb braucht es hier keine
 * eigene Taktung: Wer nichts mehr hat, tut nichts mehr. Das drosselt die Schleife von
 * selbst und hält beide Hälften der Welt vergleichbar. Ein zweiter Satz Regeln für die
 * Simulation würde unweigerlich abdriften, und Balancing wäre dann nicht mehr möglich.
 *
 * Heute hängen drei der sechs Achsen an einer Handlung: Fleiß am Arbeiten, Gier am
 * Sparen, Geselligkeit am Werben. Mut, Ehrgeiz und Verträglichkeit warten auf Kampf
 * (Punkt 6) und Politik (4.7) — sie bekommen ihre Gewichte mit den Handlungen, zu denen
 * sie gehören.
 */

export const NPC_ACTIONS = [
	'EAT',
	'BUY_FOOD',
	'TAKE_JOB',
	'WORK',
	'MOVE_IN',
	'COURT',
	// Seit 4.12: Was über das Überleben hinausgeht. Ohne diese vier kaufen NPCs
	// ausschließlich Nahrung — und jeder Beruf außer dem Bäcker hätte keine Kundschaft.
	'BUY_GARMENT',
	'WEAR_GARMENT',
	'BUY_TONIC',
	'DRINK_TONIC',
	// Seit 4.13 die fünfte Stufe: etwas Eigenes aufbauen (Punkt 29).
	'BUY_PLOT',
	// Seit 0.8.0 der Rückweg: leeren Grund abgeben, den man nicht mehr tragen kann.
	'GIVE_UP_PLOT',
	// Seit 0.9.1: wer Grund braucht und keinen findet, hilft ihn erschließen (Punkt 124).
	'SURVEY',
	'BUILD',
	'LEASE',
	'HARVEST',
	'CRAFT',
	'SELL',
	// Seit 4.14: ein eigenes Dach, Instandhaltung und Leute (Punkt 30).
	'BUY_MATERIAL',
	// Seit 5.62 getrennt davon: das Material für die eigene Werkstatt. Zwei Handlungen
	// und nicht eine — wie bei `UPGRADE_HOME` und `UPGRADE_WORKSHOP`, und aus demselben
	// Grund: Sie stehen auf verschiedenen Stufen (Vorsorge gegen Unternehmen) und meinen
	// verschiedene Waren. Ein Wohnhaus ist Fachwerk und braucht Bretter, eine Werkstatt
	// will Quader und Eisen dazu.
	'BUY_WORKSHOP_MATERIAL',
	// Seit 5.80 auch für den Ausbau: Er kostet keine Münzen mehr, sondern Material —
	// und wer es nicht hat, muss es kaufen, bevor er anfängt.
	'BUY_UPGRADE_MATERIAL',
	'BUY_INPUT',
	'BUILD_HOME',
	'RENOVATE',
	'OFFER_JOB',
	// Seit 5.29: ausbauen, was steht. Zwei Handlungen und nicht eine, weil sie auf
	// verschiedenen Stufen stehen — das Haus ist Vorsorge, die Werkstatt ist Unternehmen.
	'UPGRADE_HOME',
	'UPGRADE_WORKSHOP',
	// Seit 4.16: Wählen ist eine Handlung wie jede andere.
	'VOTE',
	'IDLE'
] as const;
export type NpcAction = (typeof NPC_ACTIONS)[number];

/** Der Zustand, aus dem heraus ein NPC entscheidet. */
export interface NpcState {
	personality: Personality;
	actionPoints: number;
	money: number;
	satiety: number;
	/** Wie viele essbare Stücke im Lager liegen. */
	food: number;
	hasHome: boolean;
	/** Ist ein freier Platz in Reichweite, in den er ziehen könnte? */
	homeAvailable: boolean;
	isMarried: boolean;
	isAdult: boolean;
	/**
	 * Steht ein Arbeitsplatz offen, an dem er verdienen könnte?
	 *
	 * Für ein Kind unter zwölf nie (0.6.0, Punkt 84) — außer es hat keinen Haushalt, der es
	 * versorgt. Das rechnet die Lageaufnahme; die Entscheidung muss es nicht wissen.
	 */
	workAvailable: boolean;
	/**
	 * Hungert ein Kind unter zwölf, das er versorgt, und liegt im Haushalt kein Brot
	 * (0.6.0, Punkt 84)? Dann ist es an ihm.
	 */
	childHungry: boolean;
	/** Hat er eine feste Anstellung? */
	hasJob: boolean;
	/** Bietet jemand mehr als die Tagelöhnerei? */
	betterJobAvailable: boolean;
	/**
	 * Sucht ein Betrieb Leute, dessen Ware in der Stadt knapp ist — und ist seine eigene
	 * Stelle nicht schon in einem solchen (5.99, Punkt 115)?
	 */
	scarceJobAvailable: boolean;
	/** Gibt es jemanden, um den er werben könnte? */
	matchAvailable: boolean;
	/** Was ein Stück Nahrung kostet. */
	foodPrice: number;

	// --- Was über das Nötigste hinausgeht (4.12) --------------------------------------
	/** Trägt er ein heiles Gewand? */
	wearsGarment: boolean;
	/** Liegt eines im Inventar, ungetragen? */
	garmentInStock: number;
	tonicInStock: number;
	/** Was ein Gewand am Markt kostet — nichts heißt: keines zu haben. */
	garmentPrice: number | null;
	tonicPrice: number | null;

	// --- Was zum Unternehmen gehört (4.13) --------------------------------------------
	/** Gehört ihm eine Werkstatt? */
	ownsWorkshop: boolean;
	/**
	 * **Gründet er einen zweiten Betrieb?** (0.15.0, Punkt 117) Wahr nur, wenn er schon einen hat,
	 * ein Handwerk in Frage kommt (`chooseSecondWorkshop`) und er Grundstück und Material ganz
	 * bezahlen kann. `workshopPrice` und das Werkstattmaterial meinen dann diesen Betrieb.
	 */
	secondWorkshop: boolean;
	/** Hat er ein unbebautes eigenes Grundstück? */
	hasFreePlot: boolean;
	/** Wie viele eigene Grundstücke leer stehen (0.8.0). */
	emptyPlots: number;
	/**
	 * Was beim nahen Steuertermin fällig wird, null, wenn er noch fern ist (0.8.0, Punkt 117).
	 */
	plotTaxDueSoon: number;
	/** Welche Ware dem Haus fehlt (0.8.3, nur für die Diagnose). */
	materialMissingItem: string | null;
	/** Welche Ware der Werkstatt fehlt (0.8.3, nur für die Diagnose). */
	workshopMaterialMissingItem: string | null;
	/** Welches Handwerk fehlt (0.8.3, nur für die Diagnose). */
	workshopGapName: string | null;
	/**
	 * Was nach einem Kauf auf Vorrat übrig bleiben muss (`landReserve`, 0.8.2): drei Jahre
	 * Grundsteuer, mindestens ein zweiter Grundstückspreis.
	 */
	landReserve: number;
	/** Pachtet er eine Abbaufläche? */
	hasLease: boolean;
	/** Steht eine Fläche zur Pacht frei? */
	leaseAvailable: boolean;
	/**
	 * **Wie viel noch in seine Kammer passt** (0.9.2). Material wird ins Inventar gekauft; wer
	 * keinen Platz hat, scheiterte bis hierher Tick für Tick an `INVENTORY_FULL` — jeder
	 * Zuzügler kam mit zwanzig Laiben bei zwanzig Plätzen an.
	 */
	inventoryFree: number;
	/**
	 * **Läuft eine Erschließung, an der er gegen Lohn mitarbeiten kann** (0.9.1, Punkt 124)?
	 * Nur gefragt für den, der Grund braucht und keinen zu kaufen findet.
	 */
	surveyAvailable: boolean;
	/** Liegen im eigenen Betrieb Waren, die noch niemand anbietet? */
	ownStockToSell: number;
	/**
	 * Was davon im eigenen Betrieb liegt und noch kein Schild hat (0.7.1) — ohne die Ware, die
	 * jemand aus der eigenen Kammer auf den Marktplatz trüge. Das eine ist der Laden, das
	 * andere die Habe, und nur den Laden hält ein Verwalter offen.
	 */
	workshopStockToSell: number;
	/** Reichen die Zutaten für einen Durchgang? */
	canCraft: boolean;
	/**
	 * Was die fehlende Zutat je Stück kostet — nichts heißt: nicht zu kaufen.
	 *
	 * **Ohne das endet jede Produktionskette nach der ersten Stufe.** Wer Getreide erntet,
	 * kann mahlen; wer Mehl braucht, muss es kaufen — und dafür gab es bis 5.17 keine
	 * Handlung. Ein Bäcker stand deshalb sein Leben lang vor einem leeren Backhaus, denn
	 * Mehl wächst auf keinem Feld.
	 */
	inputPrice: number | null;
	/**
	 * Fehlt der Stadt, was sein Betrieb herstellt, und müsste er die Zutat kaufen (0.14.1)?
	 * Dann geht der Einkauf der Ernte vor.
	 */
	craftBeforeHarvest: boolean;
	/** Was ein Grundstück kostet — nichts heißt: keines zu haben. */
	plotPrice: number | null;
	/** Was die billigste Werkstatt kostet, die hier fehlt. */
	workshopPrice: number | null;
	/** Fehlt für sie das Baumaterial? */
	workshopMaterialMissing: boolean;
	/**
	 * Was das fehlende Werkstattmaterial je Stück kostet — nichts heißt: nicht zu kaufen.
	 *
	 * **Ohne diese Angabe war `workshopMaterialMissing` eine Sperre ohne Schlüssel** (5.62):
	 * Sie hielt `BUILD` auf, und keine einzige Handlung räumte sie je aus. `BUY_MATERIAL`
	 * kauft ausschließlich Hausmaterial, und gespart wurde für den Fall mit dessen Preis —
	 * einer anderen Zahl als der gemeinten. Ein unternehmender NPC mit Grundstück und
	 * hunderttausend Münzen tat nichts.
	 *
	 * Dass es überhaupt je eine Werkstatt gab, lag an einer Ausnahme: Zimmerei, Steinmetz
	 * und Schmiede stellen ihr Baumaterial selbst her und verlangen deshalb keines.
	 */
	workshopMaterialPrice: number | null;
	leaseFee: number;

	// --- Ein eigenes Dach und was daran hängt (4.14) ----------------------------------
	/** Ist im jetzigen Zuhause noch Platz für ein Kind? */
	homeHasRoom: boolean;
	/** Gehört ihm das Haus, in dem er wohnt? */
	ownsHome: boolean;
	/** Was ein eigenes Wohnhaus kostet — nichts heißt: keines zu bauen. */
	homePrice: number | null;
	/** Fehlt Baumaterial, und ist es zu kaufen? */
	materialMissing: boolean;
	materialPrice: number | null;
	/** Steht ein eigenes Gebäude schlecht genug für eine Renovierung? */
	repairNeeded: boolean;
	repairCost: number;
	/**
	 * Steht auf einem seiner Grundstücke ein **Rohbau** (5.76)?
	 *
	 * Er geht dem Tagelohn vor: Wer eine Baustelle hat, richtet nicht fremde Häuser her,
	 * während sein eigenes halbfertig im Regen steht. **Aber nur, solange die Rücklage
	 * steht** — eine Baustelle bringt keine Münze, und wer an ihr verhungert, hat nichts
	 * gewonnen.
	 */
	ownConstruction: boolean;
	/**
	 * Was die nächste Stufe des eigenen Wohnhauses kostet — nichts heißt: keines, oder
	 * schon das Großhaus. Der Winteraufschlag steckt darin, sonst nennte die Rechnung
	 * einen Preis, den die Handlung nicht hält.
	 */
	homeUpgradePrice: number | null;
	/** Dasselbe für den eigenen Betrieb. */
	workshopUpgradePrice: number | null;
	/**
	 * Fehlt das Material für den anstehenden Ausbau, und was kostet das billigste Angebot
	 * (5.80)?
	 *
	 * **Eine Angabe für beide Ausbauten**, anders als beim Bauen (5.62): Es steht immer
	 * höchstens einer an — das Haus, wenn es voll ist, sonst die Werkstatt —, und welcher
	 * es ist, entscheidet die Bedürfnishierarchie eine Ebene höher.
	 */
	upgradeMaterialMissing: boolean;
	upgradeMaterialPrice: number | null;
	/**
	 * **Was das ganze noch fehlende Ausbaumaterial kostet** (0.14.2) — nicht nur das nächste
	 * Stück. Wer nach dem Stückpreis entschied, kaufte Bretter zu sechs und kam an Quader und
	 * Eisen nie heran: In Grünau lagen im Dezember 2026 so 143 Bretter in Kammern fest, während
	 * daneben niemand ein Haus bauen konnte.
	 */
	upgradeMaterialCost: number | null;
	/** Hat sein Betrieb eine freie Stelle, für die noch kein Lohn aushängt? */
	canOfferJob: boolean;

	// --- Teilhabe (4.16) --------------------------------------------------------------
	/** Läuft eine Wahl, bei der er noch nicht abgestimmt hat? */
	canVote: boolean;
	/** Wie weit der Wahlkampf fortgeschritten ist — 0 am Anfang, 1 am Ende. */
	campaignProgress: number;
}

/**
 * Ab wie vielen fehlenden Aktionspunkten sich ein Trank lohnt.
 *
 * Erst wenn kaum noch etwas übrig ist: Ein Trank auf halbem Stand verschenkt die Hälfte
 * seiner Wirkung, weil er nur auffüllt, was fehlt.
 */
export const TONIC_WORTH_IT_BELOW = 3;

/**
 * Wie viel Geld einer zurücklegen will, bevor er aufhört zu arbeiten.
 *
 * Die Gier bestimmt es: Ein Genügsamer arbeitet, bis das Nötigste gedeckt ist, ein
 * Gieriger hört nie auf. Gerechnet in Mahlzeiten, nicht in Münzen — sonst hinge die
 * Zahl an den Preisen und ginge beim ersten Balancing daneben.
 */
export function desiredReserve(personality: Personality, foodPrice: number): number {
	const mahlzeiten: number = 3 + Math.round(((personality.greed + 100) / 200) * 12);
	return mahlzeiten * foodPrice;
}

/**
 * Worauf einer gerade spart — oder nichts, wenn er nichts vorhat.
 *
 * **Das ist die Antwort auf Punkt 55.** Bis hierher arbeitete ein NPC nur, solange sein
 * Geld unter der Rücklage lag; war sie voll, hörte er auf. Für ein Grundstück braucht er
 * aber Rücklage *plus* Kaufpreis — und über die Rücklage kam er nie. Gemessen an der
 * Seed-Welt: Nach zwei Spieljahren standen die Einwohner in 508 von 800 Runden untätig
 * herum, mit 21 bis 45 Münzen in der Tasche, und kein Grundstück hatte den Besitzer
 * gewechselt. Die Stadt stand nicht still, weil ihr Geld fehlte, sondern weil niemand
 * einen Grund hatte, mehr zu verdienen als für das Brot von morgen.
 *
 * **Gespart wird auf den nächsten Schritt, nicht auf das ganze Vorhaben.** Erst das
 * Grundstück, dann das Haus darauf. Kleine Ziele halten den Fortschritt sichtbar, und
 * niemand hängt an einer Summe, die er in seinem Leben nicht erreicht.
 *
 * Die Reihenfolge entspricht der Bedürfnishierarchie: Das Dach für die Familie geht dem
 * Unternehmen vor. Wer nichts vorhat — der Genügsame ohne Ehrgeiz, der Verheiratete mit
 * eigenem Haus —, spart auch nicht; er arbeitet bis zur Rücklage und lebt sein Leben.
 */
export function savingsGoal(state: NpcState): SavingsGoal | null {
	if (!state.isAdult) return null;

	// Ein Dach für die Familie — dieselbe Bedingung wie in `eigenesDach`.
	if (state.isMarried && !state.ownsHome && state.homePrice !== null) {
		// **Ist das Material da, ist nur noch der Boden zu bezahlen** (5.76, Punkt 102):
		// Der Bau selbst verlangt keine Münze mehr, sondern Arbeit. Stünde hier weiter der
		// Hauspreis, verdingte sich ein Bauherr mit vollem Lager um hundert Münzen, die er
		// nie ausgeben wird — und seine eigene Baustelle bliebe liegen.
		if (!state.materialMissing) {
			return state.hasFreePlot ? null : ziel('Grundstück fürs Haus', state.plotPrice);
		}
		// **Ein Ziel, das man nicht kaufen kann, ist kein Ziel.** Fehlt das Baumaterial und
		// bietet es niemand an, war das Sparen hier zu Ende: `materialPrice` ist `null`,
		// das Vorhaben also unbezifferbar — und wer nichts vorhat, arbeitet nur bis zur
		// Rücklage. Genau daran stand die Welt still (Punkt 63): Alle acht waren
		// verheiratet und ohne Haus, keiner kam je über die Rücklage, 91 von 100 Runden
		// Müßiggang bei vollem Aktionsvorrat.
		//
		// Deshalb wird hier **durchgefallen** statt aufgegeben. Wer bauen will und kein
		// Holz findet, hat immer noch einen zweiten Weg: selbst eine Werkstatt aufmachen.
		// Und das ist keine Ausweichhandlung, sondern die Lösung — die billigste fehlende
		// ist die Zimmerei, und die stellt genau die Bretter her, an denen es scheitert.
		if (state.materialPrice !== null) return ziel('Baumaterial fürs Haus', state.materialPrice);
	}

	// **Was steht, wird erhalten — und darauf wird gespart** (0.12.0). Bis hierher fehlte
	// die Reparatur in dieser Liste, und Sparen und Handeln liefen genau so auseinander, wie
	// es die Fälle oben beschreiben: Ein Verheirateter mit eigenem Haus hatte kein Ziel,
	// arbeitete bis zur Rücklage und hörte auf. Das Brett für die Reparatur kauft er aber
	// erst, wenn es **über** die Rücklage hinaus bezahlbar ist (`sicherheit`). Er kam nie
	// hin. In Grünau standen im November 15 von 36 Erwachsenen auf die Münze genau an ihrer
	// Rücklage, mit vollem Kraftvorrat, und binnen 80 Ticks verfielen fünf Wohnhäuser, zwei
	// Bäckereien und eine Mühle — fast alle von Leuten, die das Brett nicht zahlen konnten.
	//
	// **Vor dem Anbau und der Werkstatt:** Erhalten geht vor Erweitern. Wer sein Haus
	// verliert, braucht keinen Anbau mehr. Der Preis ist derselbe, mit dem `sicherheit`
	// kauft — ein Brett für einen Anlauf, nicht das Holz für das ganze Haus (5.78).
	if (state.repairNeeded && state.materialMissing) {
		const reparatur = ziel('Material für die Reparatur', state.materialPrice);
		if (reparatur) return reparatur;
	}

	// **Und ein volles Haus spart auf den Anbau** (5.30). Dieselbe Bedingung wie in
	// `eigenesDach`: Laufen Sparen und Handeln auseinander, spart einer auf etwas, das er
	// nie tut.
	if (state.isMarried && state.ownsHome && !state.homeHasRoom) {
		// **Auf das Material, nicht auf den Preis** (5.80): Den gibt es nicht mehr. Stünde
		// hier weiter der Ausbaupreis, spränge einer mit vollem Holzlager weiter arbeiten
		// für Münzen, die er nie ausgibt — derselbe Fehler wie beim Bauen (5.76).
		if (state.homeUpgradePrice !== null) {
			return state.upgradeMaterialMissing
				? ziel('Material für den Hausausbau', ausbauKosten(state))
				: null;
		}
	}

	// Etwas Eigenes — nur, wen sein Wesen dazu drängt. Sonst spart die halbe Stadt auf eine
	// Werkstatt, und es gäbe niemanden mehr, der darin arbeitet.
	//
	// **Und nur, wenn sie zu bauen ist** (Punkt 87): Bis hierher sparte einer auf den Boden,
	// ohne zu fragen, ob danach etwas darauf steht — und kaufte ihn auch.
	if (werkstattGesucht(state) && werkstattErreichbar(state)) {
		if (!state.hasFreePlot) return ziel('Grundstück für die Werkstatt', state.plotPrice);
		// **Der Preis des Werkstattmaterials, nicht der des Hausmaterials** (5.62). Bis
		// dahin stand hier `materialPrice`: die Bretter für die Kate, während es an
		// Quadern für die Mühle fehlte. Wer auf die falsche Zahl spart, hört zu früh auf.
		//
		// Und ist es beisammen, wird **gebaut statt gespart** (5.76): Die Werkstatt selbst
		// kostet keine Münze mehr.
		return state.workshopMaterialMissing
			? ziel('Material für die Werkstatt', state.workshopMaterialPrice)
			: null;
	}

	// **Und der Betrieb braucht Nachschub.** Wer eine Werkstatt hat, aber keine Fläche,
	// spart auf die Pacht — dieselbe Voraussetzung, unter der `entfaltung` pachtet. Ohne
	// das war der erste Betrieb der Welt eine Sackgasse: Die Zimmerei stand nach
	// neunhundert Ticks noch immer ohne Holz da, weil ihre Besitzerin über die Rücklage
	// hinaus keinen Grund mehr zu arbeiten hatte — sie hatte ihr Ziel ja erreicht.
	//
	// Die gekaufte Zutat geht der Pacht vor: Wo es sie zu kaufen gibt, ist sie der kürzere
	// Weg — und für die zweite Stufe einer Kette der einzige, weil Mehl auf keinem Feld
	// wächst.
	if (state.ownsWorkshop && !state.canCraft) {
		if (state.inputPrice !== null) return ziel('Zutat für den Betrieb', state.inputPrice);
		if (!state.hasLease && state.leaseAvailable) return ziel('Pacht', state.leaseFee);
	}

	// **Und wer sie zu nutzen weiß, spart auf die größere** (5.30). Der letzte Punkt der
	// Liste, weil er der teuerste und der am wenigsten dringliche ist: Eine Werkstatt, die
	// läuft, ernährt ihren Mann auch auf der ersten Stufe.
	//
	// **Dass das hier stehen darf, hängt an `hatEigeneArbeit`.** Ohne jene Prüfung war
	// dieses Ziel verheerend — es schickte den Werkstattbesitzer zum Tagelohn und ließ
	// seinen Betrieb stillstehen. Mit ihr sagt es nur noch, was es sagen soll: Arbeite
	// weiter, du hast noch etwas vor. Die Reihenfolge der beiden Änderungen ist deshalb
	// keine Laune — die zweite ohne die erste ist ein Rückschritt, und ein gemessener.
	if (state.ownsWorkshop && state.canCraft && isEnterprising(state.personality)) {
		if (state.workshopUpgradePrice !== null) {
			return state.upgradeMaterialMissing
				? ziel('Material für den Werkstattausbau', ausbauKosten(state))
				: null;
		}
	}

	return null;
}

/** Was ein Sparziel ist: wofür, und wie viel (0.8.3). */
export interface SavingsGoal {
	art: string;
	preis: number;
}

function ziel(art: string, preis: number | null): SavingsGoal | null {
	return preis === null ? null : { art, preis };
}

/**
 * Worauf einer spart, als Zahl — `savingsGoal` ohne den Namen.
 *
 * **Eine Quelle für beides** (0.8.3): Die Diagnose fragt, *wofür* gespart wird, die
 * Entscheidung nur, *wie viel*. Stünde das Wofür in einer zweiten Funktion, liefen die beiden
 * auseinander, und genau davor warnt `idleReason`.
 */
export function savingsTarget(state: NpcState): number | null {
	return savingsGoal(state)?.preis ?? null;
}

/**
 * Ab welcher Sättigung einer sich ums Essen kümmert.
 *
 * Der Fleißige sorgt früher vor, der Träge wartet, bis es zwickt. Die Spanne liegt
 * bewusst über der Schwelle, ab der Not weh tut — auch der Trägste soll sich rühren,
 * bevor er geschwächt ist.
 */
export function eatingThreshold(personality: Personality): number {
	const spanne: number = SATIETY_COMFORTABLE - SATIETY_WEAKENED;
	return SATIETY_WEAKENED + Math.round(((personality.diligence + 100) / 200) * spanne);
}

/**
 * Die Entscheidung.
 *
 * **Die Rangfolge ist eine Bedürfnishierarchie**, keine Willkür — wer hungert, denkt nicht
 * an ein Gewand, und wer kein Dach hat, gründet keinen Betrieb. Die Stufen sind an Maslow
 * angelehnt, und sie leisten hier mehr als eine Ordnung: Sie beantworten die Frage, die
 * jede neue NPC-Handlung sonst einzeln aufwerfen würde — **wann tut er das?** Antwort:
 * wenn alles Darunterliegende gedeckt ist.
 *
 * Innerhalb einer Stufe entscheidet die Persönlichkeit, **ob** und **wie früh** — nicht,
 * was zuerst kommt. Ein Träger stirbt nicht am Hunger, weil er faul ist; er kümmert sich
 * nur später darum.
 */
export function decideNpcAction(state: NpcState): NpcAction {
	return decideNpcActionWithStage(state).action;
}

/** Die fünf Stufen in ihrer Reihenfolge — die Hierarchie als Liste, nicht als Kette. */
const STUFEN = [
	['ueberleben', ueberleben],
	['sicherheit', sicherheit],
	['zugehoerigkeit', zugehoerigkeit],
	['ansehen', ansehen],
	['entfaltung', entfaltung]
] as const;

export type Stufe = (typeof STUFEN)[number][0] | 'keine';

/**
 * Dieselbe Entscheidung, und dazu **aus welcher Stufe sie kam**.
 *
 * **Warum das nicht die Diagnose aus `idleReason` ist** (5.88): Die bildet die Hierarchie
 * nach und kann von ihr abweichen — der Kommentar dort warnt ausdrücklich davor, und
 * genau das ist auch passiert. Hier wird nichts nachgebildet: Es sind dieselben fünf
 * Funktionen in derselben Reihenfolge, nur mit einem Namen daneben. Eine Auskunft, die
 * falsch sein kann, ist keine.
 *
 * `keine` heißt: Keine Stufe wollte etwas — das ist `IDLE`, und **erst dann** lohnt die
 * Frage nach dem Warum.
 */
export function decideNpcActionWithStage(state: NpcState): { action: NpcAction; stage: Stufe } {
	for (const [name, stufe] of STUFEN) {
		const handlung: NpcAction | undefined = stufe(state);
		if (handlung) return { action: handlung, stage: name };
	}
	return { action: 'IDLE', stage: 'keine' };
}

/**
 * Die Schalter, an denen eine Entscheidung hängt — roh gezählt, nicht gedeutet.
 *
 * **Das Gegenstück zu `idleReason`** (5.88): Sie nennt einen Grund und kann sich irren;
 * das hier sind Tatsachen aus dem Zustand, aus denen der Leser selbst schließt. Wenn im
 * Bericht steht, dass 4000 Müßiggangsrunden auf Leute entfielen, die eine Werkstatt
 * ohne Zutat und ohne Pacht haben, ist das keine Diagnose — es ist die Aufschlüsselung,
 * nach der Punkt 93 verlangt.
 *
 * Kurze Namen mit Absicht: Sie stehen zu Dutzenden nebeneinander in einer Textzeile.
 */
export function stateFlags(state: NpcState): string[] {
	const flags: string[] = [];
	if (!state.isAdult) flags.push('kind');
	if (state.childHungry) flags.push('kind_hungert');
	if (state.actionPoints <= 0) flags.push('erschöpft');
	if (state.satiety < eatingThreshold(state.personality)) flags.push('hungrig');
	if (state.food > 0) flags.push('hat_brot');
	if (state.money < state.foodPrice) flags.push('kein_brotgeld');
	if (state.hasJob) flags.push('angestellt');
	if (state.workAvailable) flags.push('arbeit_da');
	if (state.ownsWorkshop) flags.push('werkstatt');
	if (state.canCraft) flags.push('kann_herstellen');
	if (state.hasLease) flags.push('pacht');
	if (state.leaseAvailable) flags.push('pacht_frei');
	if (state.ownStockToSell > 0) flags.push('ware_da');
	if (state.hasFreePlot) flags.push('bauplatz');
	if (state.surveyAvailable) flags.push('erschließung');
	if (state.ownsHome) flags.push('eigenes_dach');
	if (isEnterprising(state.personality)) flags.push('unternehmend');
	if (state.money >= desiredReserve(state.personality, state.foodPrice))
		flags.push('über_rücklage');
	return flags;
}

/**
 * Warum einer nichts tut.
 *
 * **`IDLE` ist die häufigste Handlung der Welt und sagt für sich genommen nichts.** In
 * einem Messlauf über 2000 Ticks standen 11357 von 16000 Runden auf Müßiggang — und ob
 * dahinter Zufriedenheit steckte, ein leerer Aktionsvorrat oder ein Ziel, das niemand je
 * erreichen kann, war daraus nicht zu erkennen. Der schwerste Befund dieser Phase
 * (Punkt 63: ein Sparziel, das mangels Angebot `null` wurde, und damit jeder Grund zu
 * arbeiten) kam deshalb aus dem Lesen des Codes, nicht aus dem Messen. Das soll nicht
 * wieder vorkommen.
 *
 * **Eine Diagnose, keine zweite Entscheidung.** Sie wird gestellt, _nachdem_
 * `decideNpcAction` auf `IDLE` erkannt hat, und benennt die naheliegendste Blockade — sie
 * bildet nicht jede Verzweigung der Hierarchie nach. Wer sie erweitert, sollte das im
 * Blick behalten: Eine Diagnose, die von der Entscheidung abweicht, ist schlimmer als
 * keine, weil man ihr glaubt.
 */
export const IDLE_REASONS = [
	/** Ein Kind: Werben, bauen und pachten stehen ihm noch nicht offen. */
	'TOO_YOUNG',
	/** Kein Aktionspunkt übrig — er hat seinen Tag verbraucht. */
	'EXHAUSTED',
	/** Er hätte etwas vor, aber nirgends ist Arbeit zu bekommen. */
	'NO_WORK',
	/** Er spart auf etwas und ist noch nicht so weit. Der gesunde Fall. */
	'STILL_SAVING',
	/**
	 * Sein Vorhaben ist unbezifferbar: Was er bräuchte, bietet niemand an. Genau hier
	 * stand die Welt still, und genau das war von außen nicht zu sehen.
	 */
	'GOAL_UNREACHABLE',
	/** Er hat alles, was er braucht, und nichts vor. Auch das ist ein gültiges Leben. */
	'CONTENT'
] as const;
export type IdleReason = (typeof IDLE_REASONS)[number];

export function idleReason(state: NpcState): IdleReason {
	if (!state.isAdult) return 'TOO_YOUNG';
	if (state.actionPoints <= 0) return 'EXHAUSTED';

	// **Ein Ziel, das man nicht kaufen kann.** Wer ein Vorhaben hat, dem aber der Preis
	// fehlt, weil es das Nötige nirgends gibt, spart auf nichts — und arbeitet deshalb
	// nur bis zur Rücklage. Von außen sieht das aus wie Zufriedenheit.
	//
	// **Eine Werkstatt will nur bauen, wem eine fehlt** (Punkt 87) — dieselbe Bedingung wie
	// in `savingsTarget` und `entfaltung`. Stehen alle Handwerke, hat er nichts vor.
	const willBauen: boolean =
		(state.isMarried && !state.ownsHome && state.homePrice !== null) ||
		(werkstattGesucht(state) && state.workshopPrice !== null);
	// **Und es muss wirklich unbezifferbar sein** (5.76). Seit der Bau selbst keine Münze
	// mehr kostet, ist „kein Sparziel" auch der Zustand dessen, der alles beisammen hat —
	// der baut im selben Tick und ist gar nicht müßig. Diagnostiziert wird deshalb nur der
	// Fall, um den es ging: Es fehlt Material, und niemand bietet es an.
	const nichtsZuHaben: boolean =
		(state.materialMissing && state.materialPrice === null) ||
		(state.workshopMaterialMissing && state.workshopMaterialPrice === null);
	if (willBauen && nichtsZuHaben && savingsTarget(state) === null) return 'GOAL_UNREACHABLE';

	if (savingsTarget(state) !== null) {
		return state.workAvailable && !state.hasJob ? 'STILL_SAVING' : 'NO_WORK';
	}
	return 'CONTENT';
}

/**
 * **Was hinter einem Müßiggangsgrund steht** (0.8.3). `idleReason` sagt, dass einer nichts tut;
 * hier steht, woran es hängt: Bei `GOAL_UNREACHABLE` welches Vorhaben und welche Ware, beim
 * Sparen wofür, bei der Zufriedenheit, warum er nichts vorhat. Gezählt wird das im Log und im
 * Messlauf, damit niemand den Grund erraten muss.
 *
 * **Abgeleitet aus denselben Bedingungen wie `idleReason`** und nicht daneben gestellt: Laufen
 * Diagnose und Entscheidung auseinander, ist die Auskunft schlimmer als keine.
 */
export function idleDetail(state: NpcState, grund: IdleReason): string {
	switch (grund) {
		case 'GOAL_UNREACHABLE': {
			const teile: string[] = [];
			if (
				state.isMarried &&
				!state.ownsHome &&
				state.homePrice !== null &&
				state.materialMissing &&
				state.materialPrice === null
			) {
				teile.push(`Haus: ${state.materialMissingItem ?? '?'} nicht am Markt`);
			}
			if (
				werkstattGesucht(state) &&
				state.workshopPrice !== null &&
				state.workshopMaterialMissing &&
				state.workshopMaterialPrice === null
			) {
				teile.push(
					`Werkstatt ${state.workshopGapName ?? '?'}: ` +
						`${state.workshopMaterialMissingItem ?? '?'} nicht am Markt`
				);
			}
			return teile.length > 0 ? teile.join(' + ') : 'unbekannt';
		}
		case 'STILL_SAVING':
		case 'NO_WORK':
			return savingsGoal(state)?.art ?? 'unbekannt';
		case 'CONTENT': {
			const stand: string = state.isMarried ? 'verheiratet' : 'ledig';
			if (state.ownsWorkshop && !state.secondWorkshop) return `${stand}, hat eine Werkstatt`;
			if (!isEnterprising(state.personality)) return `${stand}, nicht unternehmungslustig`;
			if (state.workshopPrice === null) return `${stand}, kein Handwerk fehlt`;
			// **Woran die Werkstatt hängt** (0.8.4) — dieselben Bedingungen wie in `entfaltung`,
			// in derselben Reihenfolge. Im zweiten Lauf standen hier noch über 1300 Fälle als
			// „sonstiges", und alle hatten weder Werkstatt noch Bauplatz.
			const werkstattHaken: string | undefined = werkstattHakt(state);
			if (werkstattHaken)
				return `${stand}, Werkstatt ${state.workshopGapName ?? '?'}: ${werkstattHaken}`;
			// **Der Rest mit seinen Schaltern** (0.8.3): Im ersten Lauf waren das 1681 Fälle, zu
			// viele für eine Restklasse. Die Schalter sagen, was zu einer Regel fehlt.
			return `${stand}, sonstiges [${stateFlags(state).join(' ')}]`;
		}
		default:
			return grund;
	}
}

/**
 * Warum ein Unternehmungslustiger ohne Werkstatt nicht an ihr baut — als kurze Angabe für
 * `idleDetail` (0.8.4). Spiegelt die Schritte `BUY_WORKSHOP_MATERIAL`, `BUILD` und
 * `BUY_PLOT` aus `entfaltung`; `undefined`, wenn keiner davon klemmt.
 */
function werkstattHakt(state: NpcState): string | undefined {
	const uebrig: number = state.money - desiredReserve(state.personality, state.foodPrice);
	if (state.hasFreePlot) {
		if (!state.workshopMaterialMissing) return undefined;
		if (state.workshopMaterialPrice === null) {
			return `${state.workshopMaterialMissingItem ?? '?'} nicht am Markt`;
		}
		return uebrig >= state.workshopMaterialPrice
			? undefined
			: `${state.workshopMaterialMissingItem ?? '?'} zu teuer`;
	}
	if (state.plotPrice === null) return 'kein Bauland zu haben';
	if (uebrig < state.plotPrice) return 'Grundstück zu teuer';
	if (werkstattErreichbar(state)) return undefined;
	// Nicht baubar — sagen, woran es am Bau hinge. Auf Vorrat kauft seit 0.15.0 niemand mehr.
	return state.workshopMaterialMissing && state.workshopMaterialPrice === null
		? `${state.workshopMaterialMissingItem ?? '?'} nicht am Markt`
		: 'nicht baubar';
}

/**
 * Was ein Charakter tun darf, den gerade niemand spielt.
 *
 * **Erhalten ja, entscheiden nein.** Wer lange nicht hereinschaut, soll nicht verhungern
 * und sein Haus nicht verfallen sehen — aber er soll auch nicht heiraten, bauen oder
 * Grundstücke erwerben. Das legte fest, was der Spieler bei seiner Rückkehr vorfindet, und
 * genau davon soll ihm nichts abgenommen werden.
 *
 * Essen, arbeiten, unter ein Dach ziehen, Material kaufen und renovieren bleiben. Das
 * Dach gehört dazu, weil ein Obdachloser sich nicht erholt und keine Kinder bekommt —
 * ihn draußen stehen zu lassen wäre keine Zurückhaltung, sondern Vernachlässigung.
 *
 * **Und er hält den Laden offen** (0.7.1). In Grünau gehörte die einzige Zimmerei einem
 * Spieler, der seit über 1200 Ticks fort war. 56 Bretter lagen in ihrem Lager, am Markt gab
 * es keines, und ohne Bretter repariert und baut niemand: Die einzige Mühle ging auf die
 * Ruine zu. Der Verwalter verkauft deshalb, was im Betrieb liegt, zum Katalogpreis. Er
 * stellt nichts her und setzt keinen Preis fest; der Erlös ist auf das begrenzt, was schon
 * dalag, und bleibt damit weit von dem Schatz entfernt, den Punkt 92 ausschließt.
 */
/**
 * Ab wann ein Charakter als verwaist gilt.
 *
 * Dieselbe Spanne wie der Deckel der Aktionspunkte, und aus demselben Grund: Nach
 * achtundvierzig Ticks steht das Budget an, und jede weitere Stunde verfällt ungenutzt.
 * Genau das ist Abwesenheit — nicht, dass jemand offline wäre, sondern dass Zeit brachliegt.
 *
 * Wer nie gesehen wurde, gilt als abwesend. Das trifft NPCs (richtig) und Spieler nach
 * einem Serverstart, bis sie das erste Mal hereinschauen (ebenfalls richtig: In der
 * Zwischenzeit soll ihr Charakter essen).
 */
export const ABSENCE_AFTER_TICKS = 48;

export function isUnattended(
	lastSeenTick: number | null,
	currentTick: number,
	after: number = ABSENCE_AFTER_TICKS
): boolean {
	if (lastSeenTick === null) return true;
	return currentTick - lastSeenTick >= after;
}

export const CARETAKER_ACTIONS: readonly NpcAction[] = [
	'EAT',
	'BUY_FOOD',
	'WORK',
	'MOVE_IN',
	'BUY_MATERIAL',
	'RENOVATE'
] as const;

/**
 * Wie viel Geld ein Verwalter für seinen Schützling bereithält (0.6.2, Punkt 92): die
 * Rücklage und, wenn das Haus verfällt und Material fehlt, dessen Preis. Das Herrichten
 * selbst kostet seit 5.78 keine Münze, nur Material und Kraft.
 */
export function caretakerNeed(state: NpcState): number {
	const ruecklage: number = desiredReserve(state.personality, state.foodPrice);
	const material: number =
		state.repairNeeded && state.materialMissing ? (state.materialPrice ?? 0) : 0;
	return ruecklage + material;
}

/** Liegt im Betrieb etwas, das ein Verwalter ans Schild hängen kann? */
function ladenOffen(state: NpcState): boolean {
	return state.workshopStockToSell > 0 && state.actionPoints > 0;
}

export function decideCaretakerAction(state: NpcState): NpcAction {
	const gewuenscht: NpcAction = decideNpcAction(state);
	const lohnNoetig: boolean =
		state.workAvailable && state.actionPoints > 0 && state.money < caretakerNeed(state);

	// **Erhalten ja, entscheiden nein — auch für den Geldbeutel** (0.6.2, Punkt 92). Bis
	// hierher verdingte sich der Verwalter jede Stunde, die nichts anderes verlangte, und
	// wer wegblieb, kam reicher zurück als jeder, der spielte. Jetzt arbeitet er nur, bis
	// Essen und Instandhaltung gedeckt sind; worauf der Charakter sonst sparen würde, ist
	// ein Vorhaben, und Vorhaben fasst der Spieler.
	if (gewuenscht === 'WORK' && !lohnNoetig) {
		// Ohne den Tagelohn bliebe vielleicht Zeit für das Haus: Die Hierarchie stellt das
		// Sparen vor das Renovieren, und für den Verwalter gibt es kein Sparen mehr.
		const ohneLohn: NpcAction = decideNpcAction({ ...state, workAvailable: false });
		if (CARETAKER_ACTIONS.includes(ohneLohn)) return ohneLohn;
		return ladenOffen(state) ? 'SELL' : 'IDLE';
	}
	if (CARETAKER_ACTIONS.includes(gewuenscht)) return gewuenscht;

	// **Nicht über die Hierarchie:** Dort steht das Verkaufen weit hinten, und jedes Vorhaben
	// davor, das dem Verwalter nicht zusteht, hätte es verdeckt. Ein eigener Schritt hält es
	// außerdem vom Marktstand fern, an dem die Hierarchie auch die Habe verkaufen würde.
	if (ladenOffen(state)) return 'SELL';

	// Was die Hierarchie sonst vorschlägt, ist eine Entscheidung — und die steht dem
	// Verwalter nicht zu. Stattdessen wird gearbeitet, aber nur, solange es nötig ist.
	if (lohnNoetig) return 'WORK';
	return 'IDLE';
}

/**
 * Stufe 1 — **Überleben**: essen, und wenn nichts da ist, welches besorgen.
 *
 * Essen kostet keinen Aktionspunkt: Wer erst dafür arbeiten müsste, verhungerte
 * ausgerechnet dann, wenn er schon geschwächt ist.
 */
function ueberleben(state: NpcState): NpcAction | undefined {
	const hungrig: boolean = state.satiety < eatingThreshold(state.personality);
	if (!hungrig) return kindVersorgen(state);

	if (state.food > 0) return 'EAT';
	if (state.money >= state.foodPrice) return 'BUY_FOOD';
	// Wer hungert und nichts hat, arbeitet — unabhängig von seinem Fleiß. Sonst
	// verhungerte der Träge zuverlässig, und Faulheit wäre keine Eigenart mehr, sondern
	// ein Todesurteil.
	if (state.workAvailable && state.actionPoints > 0) return 'WORK';
	return kindVersorgen(state);
}

/**
 * **Und wer Kinder hat, sorgt für sie** (0.6.0, Punkt 84). Ein Kind unter zwölf arbeitet
 * nicht; es isst aus dem Haushalt. Ist dort nichts, kauft der Elternteil — und hat er kein
 * Geld, geht er dafür arbeiten. Steht in der Überlebensstufe, denn für das Kind ist es eine:
 * Bis hierher verdiente es sich sein Brot selbst, vom ersten Tag an.
 */
function kindVersorgen(state: NpcState): NpcAction | undefined {
	if (!state.childHungry) return undefined;
	if (state.money >= state.foodPrice) return 'BUY_FOOD';
	if (state.workAvailable && state.actionPoints > 0) return 'WORK';
	return undefined;
}

/**
 * Bis wohin sich Arbeiten lohnt: die Rücklage, und darüber das, was der nächste Schritt
 * kostet. Ohne Vorhaben bleibt es bei der Rücklage — die Zahl von vor Punkt 55.
 */
function sparziel(state: NpcState): number {
	const ruecklage: number = desiredReserve(state.personality, state.foodPrice);
	return ruecklage + (savingsTarget(state) ?? 0);
}

/**
 * Stufe 2 — **Sicherheit**: ein Dach, ein Auskommen, eine Rücklage.
 *
 * Was hier steht, schützt vor der Stufe darunter: Die Anstellung sichert das Essen von
 * morgen, das Dach die Kinder von übermorgen (ohne Wohnraum keine Geburt, siehe 4.4).
 */
function sicherheit(state: NpcState): NpcAction | undefined {
	// **Wer die Steuer nicht tragen kann, gibt leeren Grund auf** (0.8.0, Punkt 117). Steht
	// vor allem, was Geld ausgibt: In Grünau lagen im November 20 von 52 Grundstücken brach,
	// und der Termin nahm ihren Besitzern, was sie für Brot und Bretter gebraucht hätten.
	if (state.isAdult && state.emptyPlots > 0 && state.money < state.plotTaxDueSoon) {
		return 'GIVE_UP_PLOT';
	}

	// Eine feste Stelle nehmen, wenn sie mehr bringt als die Tagelöhnerei. Kostet nichts
	// und wirkt ab der nächsten Schicht — deshalb vor dem Arbeiten.
	if (!state.hasJob && state.betterJobAvailable && state.isAdult) return 'TAKE_JOB';

	// **Umsatteln, wo die Stadt Hände braucht** (5.99, Punkt 115). Bis hierher sah sich nur
	// um, wer keine Stelle hatte — wer einmal in der Zimmerei angefangen hatte, sägte dort
	// Bretter auf Halde, während nebenan die Bäckerei Leute suchte und die Stadt verhungerte.
	// Gewechselt wird nur in einen Betrieb, dessen Ware knapp ist, und nur aus einer Stelle,
	// deren Ware es nicht ist: So pendelt niemand zwischen zwei knappen hin und her.
	//
	// **Nicht, wer einen eigenen Betrieb hat.** Für ihn ist der Wechsel eine andere Frage
	// — ob er seinen aufgibt — und die ist Schritt 4.
	if (state.scarceJobAvailable && state.isAdult && !state.ownsWorkshop) return 'TAKE_JOB';

	// Wieder zu Kräften kommen, wenn Arbeit wartet. Der Trank füllt nur auf, was fehlt;
	// im Müßiggang wäre er ein teures Getränk.
	if (
		state.actionPoints < TONIC_WORTH_IT_BELOW &&
		state.tonicInStock > 0 &&
		(state.hasJob || state.workAvailable)
	) {
		return 'DRINK_TONIC';
	}

	// Verdienen, bis die Rücklage steht. Wie hoch sie ist, sagt die Gier — und wer etwas
	// vorhat, arbeitet darüber hinaus, bis der nächste Schritt bezahlt ist (Punkt 55).
	//
	// **Aber nicht, wer eigene Arbeit liegen hat** (5.30). Tagelohn steht hier, eine
	// ganze Stufe über der Entfaltung, und griff deshalb bei jedem, der ein Sparziel
	// hatte — auch bei dem, der eine Werkstatt voller Zutaten und eine reife Pacht besaß.
	// Gemessen an zwei Läufen mit Ausbau-Sparzielen: `WORK` fast verdoppelt, `HARVEST`
	// um dreiundneunzig Prozent eingebrochen. Die Bäuerin ließ Hof und Zimmerei liegen
	// und richtete fremde Häuser her.
	//
	// Das war nie gemeint. Der Tagelohn ist der Weg dessen, der **keinen anderen hat** —
	// wer nichts besitzt, kommt an ein Grundstück nur über Lohn, und dafür wurde das
	// Sparziel erfunden. Wer erntet, verarbeitet und verkauft, hat einen besseren Weg und
	// verdient daran mehr; sich daneben zu verdingen, ist die schlechtere Wahl und wäre
	// es auch für einen Menschen.
	//
	// Geprüft wird auf **jetzt** verfügbare eigene Arbeit, nicht auf Besitz: Wem die
	// Zutaten ausgegangen sind und wer keine Fläche hat, für den ist der Tagelohn wieder
	// der richtige Weg — und genau so kommt er an das Geld für Nachschub.
	// **Die eigene Baustelle geht dem Tagelohn vor — solange das Brot gesichert ist**
	// (5.76). Wer einen Rohbau hat, soll nicht fremde Häuser herrichten, während sein
	// eigenes halbfertig im Regen steht; das ist dieselbe Überlegung wie in 5.30 für
	// Werkstatt und Pacht.
	//
	// **Aber nicht um jeden Preis, und das ist der Unterschied zu jenen beiden.** Eine
	// Werkstatt und eine Pacht *ernähren* ihren Mann — eine Baustelle nicht: Sie kostet
	// Kraft und bringt keine Münze, bis sie fertig ist. Stünde sie deshalb in
	// `hatEigeneArbeit`, hörte ein Bauherr auf zu verdienen, sobald er den ersten Stein
	// gesetzt hat, und verhungerte an seinem eigenen Haus. Die Rücklage entscheidet: Wer
	// sie hat, baut; wer sie nicht hat, geht arbeiten und baut morgen weiter.
	const ruecklage: number = desiredReserve(state.personality, state.foodPrice);
	if (state.ownConstruction && state.money >= ruecklage && state.actionPoints > 0) {
		return 'RENOVATE';
	}

	if (
		state.workAvailable &&
		state.actionPoints > 0 &&
		state.money < sparziel(state) &&
		!hatEigeneArbeit(state)
	) {
		return 'WORK';
	}

	if (!state.hasHome && state.homeAvailable) return 'MOVE_IN';

	// Ein eigenes Dach für die Familie — und die Instandhaltung dessen, was steht.
	const dach = eigenesDach(state);
	if (dach) return dach;

	// Was verfällt, verliert Wohnraum und Ertrag. Wer nicht renoviert, steht in zwanzig
	// Spieljahren vor einer Ruine.
	// **Genug Punkte für die ganze Reparatur, nicht nur für einen.** Sie kostet vier;
	// geprüft wurde auf mehr als null — derselbe Fehler wie einst beim Werben, und mit
	// derselben Folge: Der Entschluss fiel, `renovateBuilding` scheiterte an
	// `NOT_ENOUGH_ACTION_POINTS`, und in der Statistik stand `RENOVATE`, als wäre
	// hergerichtet worden. Weil ein NPC bei jedem einzelnen Punkt arbeiten geht, solange
	// er unter seinem Sparziel liegt, traf das praktisch jeden Versuch: Kein NPC hat je
	// ein eigenes Haus instand gesetzt.
	if (state.repairNeeded) {
		const uebrig: number = state.money - desiredReserve(state.personality, state.foodPrice);
		if (state.materialMissing) {
			// Material besorgen kostet Geld, aber keine Kraft — es liegt bereit, wenn die
			// Punkte zusammen sind. Deshalb steht der Kauf vor der Schwelle, nicht dahinter.
			if (state.materialPrice !== null && uebrig >= state.materialPrice && kammerFrei(state))
				return 'BUY_MATERIAL';
		} else if (state.actionPoints >= RENOVATION_ACTION_POINT_COST && uebrig >= state.repairCost) {
			return 'RENOVATE';
		}
	}

	return undefined;
}

/**
 * Stufe 3 — **Zugehörigkeit**: eine Familie gründen.
 *
 * Der Gesellige wirbt, der Eigenbrötler seltener — aber auch er kommt irgendwann dazu,
 * sonst stürbe seine Linie an seinem Wesen.
 */
function zugehoerigkeit(state: NpcState): NpcAction | undefined {
	// **Wählen kostet keine Aktionspunkte** — wie Essen. Wer erst dafür arbeiten müsste,
	// verzichtete ausgerechnet dann darauf, wenn es ihm schlecht geht; die Ärmsten gingen
	// nie zur Wahl, und das wäre eine Aussage über diese Welt, die wir nicht treffen
	// wollen.
	//
	// **Wann** einer geht, sagt sein Wesen (siehe `votingDelay`): Der Fleißige und
	// Ehrgeizige am ersten Tag, der Träge kurz vor Schluss — und wer vorher stirbt, hat
	// eben nicht gewählt.
	if (state.canVote && state.campaignProgress >= votingDelay(state.personality)) {
		return 'VOTE';
	}

	// **Genug Punkte für das ganze Werben, nicht nur für einen.** Es kostet zwei; geprüft
	// wurde auf mehr als null. Wer genau einen übrig hatte, wählte also das Werben und
	// scheiterte daran — im ersten Messlauf mit Fehlschlagzählung waren das 19 von 36
	// Versuchen, und vorher hatte es nie jemand gesehen: In der Statistik stand `COURT`,
	// als wäre geworben worden.
	if (
		!state.isMarried &&
		state.isAdult &&
		state.matchAvailable &&
		state.actionPoints >= COURT_ACTION_POINT_COST &&
		state.personality.sociability > -80
	) {
		return 'COURT';
	}
	return undefined;
}

/**
 * Stufe 4 — **Ansehen**: wie man dasteht.
 *
 * Gekauft wird nur über der Rücklage. Ein NPC, der sein letztes Geld für ein Gewand
 * ausgibt, verhungert darin — und die Rücklage hängt an der Gier: Der Genügsame kauft
 * früher, der Raffende später.
 */
function ansehen(state: NpcState): NpcAction | undefined {
	// Anziehen kostet nichts und wirkt bei jedem Umgang — deshalb vor dem Kaufen.
	if (!state.wearsGarment && state.garmentInStock > 0) return 'WEAR_GARMENT';

	const uebrig: number = state.money - desiredReserve(state.personality, state.foodPrice);

	// Kleidung nur, wer überhaupt unter Leute geht. Dem Eigenbrötler ist gleich, wie er
	// aussieht.
	if (
		!state.wearsGarment &&
		state.garmentInStock === 0 &&
		state.garmentPrice !== null &&
		uebrig >= state.garmentPrice &&
		state.personality.sociability > -50 &&
		kammerFrei(state)
	) {
		return 'BUY_GARMENT';
	}

	// Einen Trank auf Vorrat nimmt nur mit, wer arbeitet.
	if (
		state.tonicInStock === 0 &&
		state.tonicPrice !== null &&
		uebrig >= state.tonicPrice &&
		(state.hasJob || state.workAvailable) &&
		kammerFrei(state)
	) {
		return 'BUY_TONIC';
	}

	return undefined;
}

/**
 * Stufe 5 — **Entfaltung**: etwas Eigenes aufbauen.
 *
 * Hier wird aus einem Einwohner ein Unternehmer: ein Grundstück kaufen, eine Werkstatt
 * darauf stellen, Rohstoff pachten, herstellen, verkaufen. Alles davon konnten bisher nur
 * Spieler — und solange das so war, gehörte jeder Betrieb der Welt einem Menschen am
 * Bildschirm. Fiel der letzte weg, stellte niemand mehr etwas her.
 *
 * **Dass es ganz oben steht, ist die Antwort auf die Balancing-Frage.** Ein NPC, der bei
 * jeder Gelegenheit baut, verwandelt die Stadt in eine Fabriklandschaft. Hier baut nur,
 * wer satt ist, ein Dach hat, versorgt ist und Geld übrig hat — und selbst dann nur, wenn
 * sein Wesen dazu drängt.
 *
 * Die Reihenfolge innerhalb der Stufe geht **vom Vorhandenen zum Neuen**: erst
 * verwerten, was da ist (verkaufen, herstellen, ernten), dann erweitern (pachten,
 * bauen, kaufen). Sonst häufte einer Grundstücke an, während in seiner Werkstatt die
 * Ware verdirbt.
 */
function entfaltung(state: NpcState): NpcAction | undefined {
	if (!state.isAdult || state.actionPoints <= 0) return undefined;

	// Verkaufen: Was im eigenen Betrieb liegt, bringt erst als Angebot Geld. Ohne diesen
	// Schritt wäre die ganze Stufe eine Beschäftigungstherapie.
	if (state.ownStockToSell > 0) return 'SELL';

	// Leute suchen. Kostet nichts und macht aus der Einmannsache einen Betrieb — die
	// Angestellten stellen her, während der Eigentümer anderes tut.
	if (state.canOfferJob) return 'OFFER_JOB';

	// **Die Werkstatt ertüchtigen, ehe man in ihr arbeitet** (5.29).
	//
	// Die Stelle ist keine Bequemlichkeit, sondern die einzige, die je erreicht wird: Wer
	// Zutaten hat, kehrt bei `CRAFT` um, und wer eine Pacht hat, bei `HARVEST`. Alles,
	// was danach steht, sieht ein laufender Betrieb nie. Genau deshalb baut hier niemand
	// eine zweite Werkstatt — was für `BUILD` gewollt ist (`!state.ownsWorkshop`), wäre
	// für den Ausbau das Ende gewesen.
	//
	// `canCraft` als Bedingung, nicht bloß als Reihenfolge: Wer nichts zu verarbeiten
	// hat, braucht keine größere Werkstatt — dem fehlt Rohstoff, und dafür gibt es
	// `BUY_INPUT` und `LEASE` weiter unten. Es kostet ihn einen Durchgang, und den ist
	// es wert.
	if (state.ownsWorkshop && state.canCraft && isEnterprising(state.personality)) {
		const uebrigFuerAusbau: number =
			state.money - desiredReserve(state.personality, state.foodPrice);
		if (state.workshopUpgradePrice !== null) {
			// **Erst das Material, dann der Anbau** (5.80) — dieselbe Folge wie beim Bauen.
			// Der Ausbau selbst kostet seither keine Münze und keine Kraft mehr, sondern
			// Bretter und eine Baustelle.
			if (state.upgradeMaterialMissing) {
				if (
					state.upgradeMaterialPrice !== null &&
					uebrigFuerAusbau >= (ausbauKosten(state) ?? 0) &&
					kammerFrei(state)
				) {
					return 'BUY_UPGRADE_MATERIAL';
				}
			} else {
				return 'UPGRADE_WORKSHOP';
			}
		}
	}

	// **Ein zweiter Betrieb** (0.15.0, Punkt 117) — an derselben Stelle wie der Ausbau und aus
	// demselben Grund: Was hinter `CRAFT` und `HARVEST` steht, sieht ein laufender Betrieb nie.
	// Ob er sich das leisten kann, ist mit `secondWorkshop` schon beantwortet, und zwar für das
	// Ganze — Boden und Material. Wer nur das nächste Stück bezahlen kann, fängt nicht an
	// (dieselbe Lehre wie beim Ausbaumaterial, 0.14.2).
	if (state.ownsWorkshop && state.secondWorkshop && isEnterprising(state.personality)) {
		if (!state.hasFreePlot) {
			if (state.plotPrice !== null) return 'BUY_PLOT';
		} else if (state.workshopMaterialMissing) {
			if (state.workshopMaterialPrice !== null && kammerFrei(state)) {
				return 'BUY_WORKSHOP_MATERIAL';
			}
		} else {
			return 'BUILD';
		}
	}

	// Herstellen, solange Zutaten da sind.
	if (state.canCraft) return 'CRAFT';

	const uebrig: number = state.money - desiredReserve(state.personality, state.foodPrice);

	// **Die Werkstatt vor der Pacht, wenn der Stadt ihre Ware fehlt** (0.14.1). Geerntet werden
	// kann an jedem Tag, und deshalb kam ein Pächter nie dazu, eine Zutat zu kaufen: Im
	// Dezember 2026 holte einer Erz auf einen Haufen von 500, während seine Zimmerei stillstand
	// und kein Brett in der Stadt zu haben war.
	if (
		state.hasLease &&
		state.ownsWorkshop &&
		state.craftBeforeHarvest &&
		state.inputPrice !== null &&
		uebrig >= state.inputPrice &&
		kammerFrei(state)
	) {
		return 'BUY_INPUT';
	}

	// Ernten, was die gepachtete Fläche hergibt.
	if (state.hasLease) return 'HARVEST';

	// **Zutaten kaufen, was nicht aus dem Boden kommt.** Die zweite Stufe jeder Kette hat
	// keine Fläche: Mehl wächst nicht, es wird gemahlen. Wer einen Betrieb hat, dem die
	// Zutat fehlt, und sie am Markt findet, holt sie sich dort — das ist zugleich die
	// Nachfrage, von der die Stufe davor lebt.
	if (state.ownsWorkshop && !state.canCraft && state.inputPrice !== null) {
		if (uebrig >= state.inputPrice && kammerFrei(state)) return 'BUY_INPUT';
	}

	// Eine Fläche pachten, wenn der eigene Betrieb Rohstoff braucht.
	if (state.ownsWorkshop && !state.hasLease && state.leaseAvailable && uebrig >= state.leaseFee) {
		return 'LEASE';
	}

	// **Erst das Material, dann das Haus** (5.62) — dieselbe Folge wie beim eigenen Dach.
	// Ohne diesen Schritt war die Prüfung darunter eine Tür, die sich nie öffnete: Sie
	// verlangte vollständiges Material, und nichts in dieser Welt beschaffte es.
	if (
		!state.ownsWorkshop &&
		state.hasFreePlot &&
		state.workshopPrice !== null &&
		state.workshopMaterialMissing &&
		state.workshopMaterialPrice !== null &&
		uebrig >= state.workshopMaterialPrice &&
		isEnterprising(state.personality) &&
		kammerFrei(state)
	) {
		return 'BUY_WORKSHOP_MATERIAL';
	}

	// **Bauen ist die teuerste Entscheidung und steht deshalb hinten.** Wer nichts
	// unternimmt, verliert nichts; wer zu früh baut, hat kein Geld mehr für Brot.
	//
	// Geprüft wird auch das Material: Ein NPC, der es nicht hat, versuchte es sonst in
	// **jedem** Tick aufs Neue und käme nie dazu, etwas anderes zu tun. Genau das war im
	// Selbsterhaltungstest zu sehen — sieben von acht standen Tick für Tick vor demselben
	// leeren Bauplatz.
	if (
		!state.ownsWorkshop &&
		state.hasFreePlot &&
		state.workshopPrice !== null &&
		!state.workshopMaterialMissing &&
		isEnterprising(state.personality)
	) {
		return 'BUILD';
	}

	// Ein Grundstück, um darauf zu bauen. Erst danach lohnt der Blick auf die Werkstatt.
	if (
		!state.ownsWorkshop &&
		!state.hasFreePlot &&
		state.plotPrice !== null &&
		uebrig >= state.plotPrice &&
		isEnterprising(state.personality) &&
		// **Für eine Werkstatt, die er bauen kann** (Punkt 87). Bis 0.15.0 kaufte er den Boden
		// auch auf Vorrat, wenn er ihn halten konnte — und so standen in Grünau im Dezember 2026
		// 21 Plätze leer, deren Besitzer nichts darauf vorhatten. Dieselbe Regel wie bei der
		// Versteigerung (`bauabsicht`).
		werkstattErreichbar(state)
	) {
		return 'BUY_PLOT';
	}

	// **Und wo es keinen gibt, hilft er ihn schaffen** (0.9.1, Punkt 124). Bis hierher stand
	// ein Unternehmungslustiger mit Geld und ohne Grund einfach da: Arbeiten ging er nicht,
	// weil er über seinem Sparziel lag, und gerade deshalb leistete er auch keine der
	// Erschließungsschichten, auf die er wartete. Im Messlauf (Saat 86, 600 Ticks) kamen so
	// 31 Schichten zusammen, während 1360 Mal jemand auf Bauland wartete.
	if (hilftErschliessen(state)) return 'SURVEY';

	return undefined;
}

/**
 * **Wer Grund braucht, keinen kaufen kann und an einer Erschließung mitarbeiten könnte**
 * (0.9.1, Punkt 124) — für ein Haus der Familie oder für die eigene Werkstatt.
 *
 * Er wird dafür bezahlt wie jeder Tagelöhner: Das ist keine Fron, sondern Lohnarbeit an der
 * Stelle, an der sie ihm selbst am meisten nützt.
 */
/**
 * Passt noch etwas in seine Kammer? Ohne Platz kein Kauf (0.9.2) — Material, Gewand, Trank
 * und Zutaten gehen alle ins Inventar, und jeder dieser Käufe scheiterte sonst Tick für Tick.
 */
/** Was der Ausbau noch kostet — im Ganzen, ersatzweise das nächste Stück. */
function ausbauKosten(state: NpcState): number | null {
	if (state.upgradeMaterialPrice === null) return null;
	return Math.max(state.upgradeMaterialPrice, state.upgradeMaterialCost ?? 0);
}

function kammerFrei(state: NpcState): boolean {
	return roomForGoods(state) > 0;
}

/** So viele Laibe will einer in der Kammer haben — und so viel Platz hält er dafür frei. */
export const BREAD_RESERVE = 5;

/**
 * **Wie viel Platz für alles bleibt, was kein Brot ist** (0.14.1). Bretter, Zutaten und der
 * Trank durften die Kammer bis auf den letzten Platz füllen; wer dann Hunger bekam, stand mit
 * Geld in der Hand vor vollen Brotständen und konnte nichts mehr kaufen.
 */
export function roomForGoods(state: Pick<NpcState, 'inventoryFree' | 'food'>): number {
	return Math.max(0, state.inventoryFree - Math.max(0, BREAD_RESERVE - state.food));
}

function hilftErschliessen(state: NpcState): boolean {
	if (!state.isAdult || state.actionPoints < REPAIR_ACTION_POINT_COST) return false;
	if (!state.surveyAvailable || state.plotPrice !== null || state.hasFreePlot) return false;
	const fuersHaus: boolean = state.isMarried && !state.ownsHome && state.homePrice !== null;
	const fuerDieWerkstatt: boolean = werkstattGesucht(state) && state.workshopPrice !== null;
	return fuersHaus || fuerDieWerkstatt;
}

/**
 * Hat er Arbeit, die auf ihn wartet?
 *
 * Die drei Handlungen der Entfaltung, die Geld einbringen: verkaufen, was im Lager liegt,
 * verarbeiten, was an Zutaten da ist, ernten, was die Pacht hergibt. Wer eines davon
 * kann, verdingt sich nicht für Tagelohn.
 *
 * **Volljährig muss er sein**, denn nur dann kommt die Entfaltung überhaupt zum Zug — ein
 * Kind, dem man hier den Tagelohn nähme, stünde untätig da.
 *
 * **Ernten bringt nur Geld, wenn jemand die Ernte verarbeiten kann** (5.67). Die Pacht
 * zählte hier für sich allein, und das war eine Behauptung über Einkommen, die die Ernte
 * nicht einlöst: Sie bringt Holz, und Holz wird erst zu Geld, wenn es einer versägt oder
 * verkauft. Wem die Werkstatt zur Ruine fiel, der hatte beides nicht — und war zugleich
 * vom Tagelohn ausgeschlossen, **weil** er eine Pacht hatte.
 *
 * Im Messlauf war das ein Mann mit null Münzen, 3082 Stämmen im Hof und einem Sparziel
 * von vierzig, das er nie erreichen konnte: Er erntete in 199 von 200 Runden auf einen
 * Haufen, den niemand kaufen konnte. Die Diagnose meldete dazu `STILL_SAVING` — den
 * gesunden Fall.
 *
 * Seit 5.67 kommt die Ernte über `ownStockToSell` auf den Markt, und damit **ist** die
 * Pacht eines Werkstattlosen wieder Arbeit, die Geld bringt — aber erst, wenn er das
 * Standgeld hat. Wer keines hat, muss zum Tagelohn zurückdürfen. Genau diese Lücke
 * schließt die Bedingung hier: Sie prüft die Werkstatt, und der Verkauf steht ohnehin
 * schon als eigener Fall daneben.
 */
function hatEigeneArbeit(state: NpcState): boolean {
	return (
		state.isAdult &&
		(state.ownStockToSell > 0 || state.canCraft || (state.hasLease && state.ownsWorkshop))
	);
}

/**
 * Ab wann einer etwas Eigenes wagt.
 *
 * Ehrgeiz treibt, Trägheit bremst, und beides zusammen ergibt die Neigung. Die Schwelle
 * liegt über der Mitte: Ein Betrieb ist Arbeit, und die meisten Leute begnügen sich mit
 * einer Anstellung — sonst stünde nach zwei Generationen in jeder Gasse eine Werkstatt,
 * und niemand wäre mehr da, der darin arbeitet.
 */
export const ENTERPRISE_THRESHOLD = 20;

/**
 * **Ließe sich eine Werkstatt bauen?** (Punkt 87) Es fehlt eine, und ihr Material ist da oder
 * am Markt zu haben — genau das, was `BUILD` und `BUY_WORKSHOP_MATERIAL` verlangen.
 *
 * Gefragt wird es überall, wo ein Unternehmungslustiger auf eine Werkstatt hinarbeitet:
 * beim Sparen, beim Kauf des Bodens und in der Diagnose. Laufen die drei auseinander, kauft
 * einer Bauland, auf dem er nie baut, und `idleReason` nennt das Sparen.
 */
/**
 * Arbeitet er auf eine Werkstatt hin — die erste oder, seit 0.15.0, eine weitere?
 */
function werkstattGesucht(state: NpcState): boolean {
	return (!state.ownsWorkshop || state.secondWorkshop) && isEnterprising(state.personality);
}

function werkstattErreichbar(state: NpcState): boolean {
	return (
		state.workshopPrice !== null &&
		(!state.workshopMaterialMissing || state.workshopMaterialPrice !== null)
	);
}

export function isEnterprising(personality: Personality): boolean {
	return (personality.ambition + personality.diligence) / 2 >= ENTERPRISE_THRESHOLD;
}

/**
 * Ab welchem Zustand ein NPC sein eigenes Haus herrichtet.
 *
 * Dieselbe Schwelle wie beim Bürgermeister und den öffentlichen Bauten (4.7c): bei der
 * Hälfte. Früher wäre Verschwendung, später verliert das Haus schon Wohnraum — und wer
 * nicht renoviert, dessen Werk fällt nach zwanzig Spieljahren zur Ruine.
 */
export const REPAIR_BELOW = 50;

/**
 * Ein eigenes Dach — die Stufe, an der die Bevölkerung hängt.
 *
 * **Ohne Platz keine Kinder** (4.4), und die städtische Unterkunft ist ein Auffangnetz,
 * kein Zuhause: Sie fasst zwanzig, und wenn sie voll ist, wächst niemand mehr nach. Wer
 * eine Familie gründet, baut deshalb sein eigenes Haus, **auch wenn in der Unterkunft
 * noch ein Bett frei wäre** — die freie Pritsche ist kein Grund, keine Kinder zu bekommen.
 *
 * Deshalb steht der Hausbau in der **Sicherheitsstufe** und nicht bei der Entfaltung: Er
 * ist kein Unternehmen, sondern Vorsorge.
 *
 * Die drei Schritte in ihrer natürlichen Folge — erst das Material, dann der Boden, dann
 * das Haus. Jeder einzelne ist eine Handlung, und jede kann daran scheitern, dass das
 * Geld nicht reicht; dann wartet er eben und arbeitet weiter.
 */
function eigenesDach(state: NpcState): NpcAction | undefined {
	// **Ist das eigene Haus voll, wird angebaut** (5.29). Derselbe Beweggrund, der es
	// hat bauen lassen: ohne Platz keine Kinder. Und dieselbe Zurückhaltung — geprüft
	// wird, ob wirklich kein Bett mehr frei ist, sonst baute jeder Verheiratete sein Haus
	// bis zum Großhaus aus, bloß weil er es sich leisten kann.
	//
	// Der Kraftvorrat, den die höhere Stufe trägt, kommt dabei mit heraus, ist aber nicht
	// der Grund: Ein NPC, der ausbaut, um mehr Aktionspunkte anzusammeln, rechnet — und
	// diese Welt entscheidet aus Bedürfnissen.
	if (state.isMarried && state.ownsHome && !state.homeHasRoom) {
		const uebrig: number = state.money - desiredReserve(state.personality, state.foodPrice);
		if (state.homeUpgradePrice !== null) {
			if (state.upgradeMaterialMissing) {
				if (
					state.upgradeMaterialPrice !== null &&
					uebrig >= (ausbauKosten(state) ?? 0) &&
					kammerFrei(state)
				) {
					return 'BUY_UPGRADE_MATERIAL';
				}
			} else {
				return 'UPGRADE_HOME';
			}
		}
	}

	// Nur wer eine Familie hat, braucht ein Haus. Ein Alleinstehender ist in der
	// Unterkunft versorgt — und wer schon eines besitzt, baut kein zweites.
	if (!state.isMarried || state.ownsHome) return undefined;
	if (state.homePrice === null) return undefined;

	// **Jeder Schritt kostet, was er kostet** (5.62). Bis hierher stand vor allen dreien
	// eine Schwelle in Höhe des ganzen Hauspreises — auch vor dem Grundstück für vierzig
	// und vor dem einzelnen Brett.
	//
	// Zusammen mit `savingsTarget` ergab das eine Sackgasse, aus der niemand herausfand:
	// Gespart wird auf den **nächsten Schritt** (vierzig für das Grundstück), gearbeitet
	// wird, solange das Geld unter Rücklage plus Sparziel liegt — und mit den vierzig in
	// der Hand tat er dann nichts, weil die Schwelle hundert verlangte. Er hatte sein
	// eigenes Ziel erreicht und stand still.
	//
	// Auf Live war das mit bloßem Auge zu sehen: Zwei Einwohnerinnen kauften im Winter 97
	// ein Grundstück und hatten drei Spieljahre später noch immer nicht darauf gebaut.
	// Dieselbe Regel steht ein paar Zeilen weiter oben schon geschrieben — laufen Sparen
	// und Handeln auseinander, spart einer auf etwas, das er nie tut.
	const uebrig: number = state.money - desiredReserve(state.personality, state.foodPrice);

	// **Erst instand setzen, dann bauen** (0.15.0). Steht etwas zur Reparatur an, meint
	// `materialMissing` das Material dafür — ein Brett statt der vier fürs Haus. Bis hierher
	// las der Hausbau dieselbe Angabe: Ein Bäcker mit baufälliger Backstube, einem Brett in der
	// Kammer und einem Bauplatz versuchte im Messlauf 191-mal zu bauen und scheiterte jedes Mal
	// an `NOT_IN_STOCK`. Die Reparatur kommt oben in der Sicherheitsstufe dran, sobald Kraft und
	// Geld reichen.
	if (state.repairNeeded) return undefined;

	if (state.materialMissing) {
		return state.materialPrice !== null && uebrig >= state.materialPrice && kammerFrei(state)
			? 'BUY_MATERIAL'
			: undefined;
	}
	if (!state.hasFreePlot) {
		// **Kein Grund zu haben? Dann mit anpacken** (0.9.1, Punkt 124).
		if (hilftErschliessen(state)) return 'SURVEY';
		return state.plotPrice !== null && uebrig >= state.plotPrice ? 'BUY_PLOT' : undefined;
	}
	// **Material und Grundstück genügen** (5.76, Punkt 102). Bis dahin stand hier noch
	// eine Schwelle in Höhe des Hauspreises — den es seither nicht mehr gibt: Ein Bau
	// kostet Material und Arbeit, und beides ist an dieser Stelle beisammen. Bliebe die
	// Schwelle stehen, spielte sich der alte Fehler ein zweites Mal ab (5.62): Gespart
	// wird auf den nächsten Schritt, gehandelt erst bei einer höheren Zahl — und
	// dazwischen steht einer mit vollem Bauplatz und tut nichts.
	return 'BUILD_HOME';
}
