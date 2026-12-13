import * as worldService from '$lib/server/service/worldService';
import * as regionService from '$lib/server/service/regionService';
import { tickWorld, type CityTick, type WorldTick } from '$lib/server/worldTick';
import { OFFICE_NAMES } from '$lib/game/election.logic';

/**
 * Der Herzschlag der Welt.
 *
 * Ein Intervall im Serverprozess, kein Cron: Auf dem Uberspace läuft die App als **ein**
 * Node-Prozess, damit ist das der kürzeste Weg. Ein Cron gegen einen geschützten Endpunkt
 * wäre robuster, weil er einen hängenden Prozess sichtbar macht — das lohnt sich, sobald
 * die Welt echte Spieler hat und ein stehengebliebener Takt auffiele. Bis dahin gilt:
 * Fällt der Prozess aus, fällt der Takt mit ihm, und die verpasste Zeit wird beim
 * nächsten Start übersprungen.
 *
 * **Nachgesehen wird jede Minute, weitergestellt wird stündlich.** Der Takt selbst muss
 * nicht genau sein: `advanceWorld()` rechnet aus der vergangenen Echtzeit, wie viele
 * Ticks fällig sind, und verschiebt den Ankerpunkt um genau diese — nicht auf „jetzt“.
 * Ein Intervall, das ein paar Sekunden nachgeht, summiert sich damit nicht auf.
 */
const NACHSEHEN_ALLE_MS = 60 * 1000;

let laufend: NodeJS.Timeout | undefined;

/** Was gerade rechnet. Beim Herunterfahren soll keine Stunde mittendrin abreißen. */
const inArbeit = new Set<Promise<void>>();

export function startTicker(): void {
	// Der Dev-Server lädt Servermodule bei Änderungen neu; ohne diese Sperre liefen
	// mehrere Intervalle nebeneinander und die Welt bekäme mehrere Herzschläge.
	if (laufend) return;

	laufend = setInterval(schlagenUndMerken, NACHSEHEN_ALLE_MS);

	// Beim Start einmal sofort: Nach einem Neustart soll die Uhr nicht erst eine Minute
	// falsch gehen.
	schlagenUndMerken();
}

/** Hält den Takt an und wartet, bis der laufende Durchgang fertig ist. */
export async function stopTicker(): Promise<void> {
	clearInterval(laufend);
	laufend = undefined;
	await Promise.allSettled(inArbeit);
}

function schlagenUndMerken(): void {
	const schlag: Promise<void> = schlagen().finally(() => inArbeit.delete(schlag));
	inArbeit.add(schlag);
}

async function schlagen(): Promise<void> {
	try {
		const geschehen = await worldService.advanceWorld();
		if (!geschehen) return;

		if (geschehen.missed > 0) {
			console.info(
				`Weltzeit um ${geschehen.ticks} Ticks vorgestellt, davon ${geschehen.missed} verpasst ` +
					'(Serverausfall) — für die übersprungene Zeit wächst nichts nach.'
			);
		}

		// **Genau ein Wurf je Herzschlag**, auch wenn die Uhr gerade über eine Ausfallzeit
		// gesprungen ist: Die übersprungenen Ticks haben für alles Handelnde nicht
		// stattgefunden, und dazu gehört das Sterben. Sonst raffte ein Wochenendausfall
		// beim Neustart eine halbe Generation dahin — für Spieler, die nicht zusehen
		// konnten. Nur der Zuzug zählt die verstrichene Zeit mit (5.47), und deshalb
		// bekommt der Takt sie mitgegeben.
		const stunde = await tickWorld(geschehen.currentTick, { elapsedTicks: geschehen.ticks });

		// **Und was in dieser Stunde geschehen ist, kommt ins Log.** Das Erzählen gehört
		// hierher und nicht in den Takt (5.69): Derselbe Takt läuft im Messlauf und in den
		// Tests, und dort wäre jede dieser Zeilen Lärm.
		// Mit mehr als einer Stadt muss jede Zeile sagen, wo es geschah (0.11.10). Mit einer
		// bleibt das Log, wie es war.
		const namen: Map<string, string> | undefined =
			stunde.cities.length > 1
				? new Map(
						await Promise.all(
							stunde.cities.map(
								async (ort) =>
									[
										ort.regionId,
										(await regionService.getRegion(ort.regionId))?.name ?? '?'
									] as const
							)
						)
					)
				: undefined;
		berichten(stunde, namen);
	} catch (error) {
		// Ein gescheiterter Takt darf den Server nicht mitnehmen: Der nächste Durchlauf
		// holt dieselbe Zeit nach, weil sich alles aus `lastTickAt` ergibt und nicht aus
		// der Zahl der Versuche.
		console.error('Die Weltzeit ließ sich nicht weiterstellen:', error);
	}
}

/** Eine Stunde Grünau, in Zeilen. */
function berichten(stunde: WorldTick, namen?: Map<string, string>): void {
	for (const geburt of stunde.family.births) {
		console.info(`${geburt.name} ist zur Welt gekommen.`);
	}

	if (stunde.npcs.acted > 0) {
		console.info(`${stunde.npcs.acted} Einwohner haben gehandelt:`, stunde.npcs.byAction);
	}

	// **Und warum die übrigen nichts getan haben** (5.62).
	//
	// `idleReason` beantwortet das seit 4.17 je NPC und Tick, `actForNpcs` zählt es mit —
	// und der Ticker warf es weg. Auf dem laufenden Server stand deshalb nur eine große
	// Zahl neben `IDLE`, und ob dahinter Zufriedenheit steckte, ein leerer Aktionsvorrat
	// oder ein Vorhaben, das niemand je erreichen kann, war von außen nicht zu
	// unterscheiden.
	if (Object.keys(stunde.npcs.byIdleReason).length > 0) {
		console.info('Warum die anderen nichts taten:', stunde.npcs.byIdleReason);
	}
	// **Und woran genau** (0.8.3): welches Vorhaben, welche Ware, welches Sparziel.
	if (Object.keys(stunde.npcs.byIdleDetail).length > 0) {
		console.info('Woran genau:', stunde.npcs.byIdleDetail);
	}
	// **Wohin das Geld der Bürger ging** (0.8.3, Punkt 101), je Handlungsart.
	if (Object.keys(stunde.npcs.byMoney).length > 0) {
		console.info(
			'Geld je Handlung:',
			Object.fromEntries(
				Object.entries(stunde.npcs.byMoney).map(([was, posten]) => [
					was,
					`+${posten.ein} / -${posten.aus}`
				])
			)
		);
	}

	// **Wer Geld bräuchte und es verpfänden könnte** (0.8.6, Punkt 43): je Vorhaben die Zahl
	// der Wartenden, wie viele davon ein Pfand hätten, und die mittlere Lücke.
	if (Object.keys(stunde.npcs.byCredit).length > 0) {
		console.info(
			'Kreditbedarf:',
			Object.fromEntries(
				Object.entries(stunde.npcs.byCredit).map(([art, k]) => [
					art,
					`${k.faelle} (mit Pfand ${k.mitPfand}), Lücke Ø ${Math.round(k.luecke / k.faelle)}`
				])
			)
		);
	}

	// Was ein NPC beschlossen hat und dann doch nicht konnte. Meist leer — und wenn nicht,
	// ist es der interessanteste Teil des Protokolls: Ein Entschluss, der jeden Tick aufs
	// Neue scheitert, ist eine Schleife, die niemand sieht.
	if (Object.keys(stunde.npcs.byFailure).length > 0) {
		console.warn('Woran es scheiterte:', stunde.npcs.byFailure);
	}

	for (const ort of stunde.cities) {
		if (namen) console.info(`— ${namen.get(ort.regionId)} —`);
		berichteStadt(ort);
	}

	for (const fall of stunde.deaths) {
		console.info(
			`${fall.name} ist mit ${fall.age} Jahren ` +
				`${fall.cause === 'HUNGER' ? 'an Entkräftung gestorben' : 'gestorben'}` +
				(fall.extinctDynastyId
					? ' — ohne Erben. Das Haus ist erloschen.'
					: fall.heirId
						? `. Erbe: ${fall.heirId}.`
						: '.')
		);
	}
}

/** Was in einer Stadt geschah (0.11.10) — bis dahin Teil von `berichten`. */
function berichteStadt(ort: CityTick): void {
	if (ort.arrival) {
		const ankunft = ort.arrival;
		// **Eine Familie als Familie** (0.9.0): wer mitkam, mit Rolle und Alter.
		const mit: string =
			ankunft.members.length > 1
				? ` (${ankunft.form}: ` +
					ankunft.members.map((m) => `${m.name} ${m.rolle} ${m.alter}`).join(', ') +
					')'
				: '';
		console.info(
			`${ankunft.name} ${ankunft.house} ist angekommen — ` +
				`${ankunft.skill}, ${ankunft.money} Muenzen${mit}.`
		);
	}

	if (ort.election.opened) console.info('Eine Wahl ist ausgerufen.');
	if (ort.election.closed) {
		console.info(
			`Wahl ausgezaehlt: ${ort.election.closed.votes} Stimmen auf ` +
				`${ort.election.closed.candidates} Kandidaten.`
		);
	}

	if (ort.maintained) {
		console.info(
			`Der Buergermeister liess ${ort.maintained.building} herrichten ` +
				`(${ort.maintained.spent} Muenzen).`
		);
	}

	if (ort.escheated > 0) {
		console.info(`${ort.escheated} heimgefallene Anwesen sind ausgeboten.`);
	}

	if (ort.auctions.closed > 0) {
		console.info(
			`${ort.auctions.closed} Versteigerungen beendet, ${ort.auctions.awarded} mit Zuschlag.`
		);
	}

	if (ort.governed) {
		console.info(
			`Amtshandlung: ${ort.governed.action}` +
				(ort.governed.detail ? ` (${ort.governed.detail})` : '') +
				(ort.governed.value !== undefined ? ` — ${ort.governed.value}` : '')
		);
	}

	if (ort.tax) {
		console.info(
			`Grundsteuer: ${ort.tax.collected} Muenzen von ${ort.tax.payers} Besitzern` +
				(ort.tax.shortfall > 0 ? `, ${ort.tax.shortfall} nicht eintreibbar.` : '.')
		);
	}

	for (const sold of ort.stipends) {
		if (sold.paid > 0) {
			console.info(
				`${OFFICE_NAMES[sold.office]} ${sold.name}: ${sold.paid} Muenzen Aufwandsentschaedigung` +
					(sold.shortfall > 0 ? ` (${sold.shortfall} blieb die Kasse schuldig).` : '.')
			);
		} else {
			console.info(
				`Die Stadtkasse konnte ${OFFICE_NAMES[sold.office]} ${sold.name} nicht bezahlen.`
			);
		}
	}

	for (const fall of ort.orphans.fostered) {
		console.info(`Waise ${fall.child} kommt bei ${fall.guardian} unter.`);
	}
	if (ort.orphans.admitted.length > 0) {
		console.info(`${ort.orphans.admitted.length} Waisen ins Waisenhaus aufgenommen.`);
	}
	if (ort.orphans.bought > 0) {
		console.info(
			`Die Stadt kaufte ${ort.orphans.bought} Brote für die Waisen (${ort.orphans.spent} Muenzen).`
		);
	}
	// **Was nicht geklappt hat, zuerst sichtbar machen:** Ein hungerndes Kind im Waisenhaus
	// heißt, dass am Markt kein Brot lag oder die Kasse leer war.
	if (ort.orphans.unfed > 0 || ort.orphans.unplaced > 0) {
		console.warn(
			`Waisen ohne Versorgung: ${ort.orphans.unfed} ohne Brot, ` +
				`${ort.orphans.unplaced} ohne Platz.`
		);
	}

	if (ort.hazard) {
		console.info(`Brand in ${ort.hazard.what} — Zustand um ${ort.hazard.value} gefallen.`);
	}
}
