import * as chronicleService from '$lib/server/service/chronicleService';
import { Op, type Transaction } from 'sequelize';
import type { ActionFailureReason } from '$lib/game/actionFailure';
import { sequelize } from '$lib/db/sequelize';
import { Building } from '$lib/db/model/building';
import { Character } from '$lib/db/model/character';
import { Employment } from '$lib/db/model/employment';
import { canTakeJob, positionsAt, workShift } from '$lib/game/employment.logic';
import { type Recipe, titheOn, yieldOf } from '$lib/game/production.logic';
import { getItemTemplate } from '$lib/model/itemTemplate';
import { AGE_OF_MAJORITY, ageInYears, seasonOf } from '$lib/game/time';
import * as buildingService from '$lib/server/service/buildingService';
import * as treasuryService from '$lib/server/service/treasuryService';
import { isUnderConstruction } from '$lib/game/building.logic';
import { Region } from '$lib/db/model/region';
import { Plot } from '$lib/db/model/plot';
import * as characterService from '$lib/server/service/characterService';
import * as electionService from '$lib/server/service/electionService';
import * as lawService from '$lib/server/service/lawService';
import * as nameService from '$lib/server/service/nameService';
import * as productionService from '$lib/server/service/productionService';
import * as regionService from '$lib/server/service/regionService';
import * as skillService from '$lib/server/service/skillService';
import * as tradeService from '$lib/server/service/tradeService';
import * as worldService from '$lib/server/service/worldService';

/**
 * Anstellung: für fremde Rechnung arbeiten.
 *
 * Bis 4.6d war ein Betrieb ein Werkzeug — wer mahlte, mahlte sein eigenes Getreide. Hier
 * wird er ein Arbeitgeber: Der Angestellte setzt seine Aktionspunkte ein, der Ertrag
 * geht ins Betriebslager, der Lohn aus der Kasse des Eigentümers an ihn.
 *
 * Damit hat zum ersten Mal Geld einen **Ursprung mit Deckung**. Die städtische Schmiede
 * zahlt aus dem Nichts; ein privater Betrieb kann nur zahlen, was er hat. Genau deshalb
 * kann die Schmiede ab jetzt zurückgebaut werden — sobald genug Betriebe stehen.
 */

export type EmploymentResult = { ok: true } | { ok: false; reason: ActionFailureReason };

/**
 * Steht dieses Gebäude auf einer Abbaufläche? Dann liefert der Boden das Rezept.
 *
 * Nur für Häuser ohne eigenes Rezept gedacht — den Hof einer Pacht. Eine Werkstatt auf
 * einem Acker (die es nicht geben kann, weil Bauland und Abbaufläche verschiedene
 * `PlotType` sind) behielte ihres.
 */
async function abbauFlaeche(
	plotId: string | null
): Promise<{ recipe: Recipe; regionId: string } | undefined> {
	if (!plotId) return undefined;

	const flaeche = await Plot.findByPk(plotId);
	if (!flaeche || flaeche.dataValues.type !== 'RESOURCE') return undefined;

	const rezept = productionService.harvestRecipe(flaeche.dataValues.resourceType);
	if (!rezept) return undefined;

	// Die **Stadt** zur Fläche, nicht die Fläche selbst (5.24, Punkt 65): Dort wird der
	// Zehnt beschlossen, und dorthin gehört er auch.
	return { recipe: rezept, regionId: await regionService.cityOf(flaeche.dataValues.RegionId) };
}

/**
 * Wer über die Belegschaft eines Hauses bestimmt.
 *
 * Bei einem staedtischen Gebaeude ist es der Amtsinhaber: Der Sold der Wache ist eine
 * Amtsentscheidung, kein Gesetz und keine Konstante. Damit braucht die Stadt keinen
 * eigenen Anstellungsweg — sie ist einfach ein Arbeitgeber wie andere.
 *
 * Dieselbe Frage stellen der Aushang und die Entlassung. Zweimal geschrieben liefe sie
 * mit der Zeit auseinander, und dann könnte einer aushängen, was der andere nicht wieder
 * abnehmen darf.
 */
async function darfBestimmen(
	gebaeude: { id: string; ownerType: string; OwnerCharacterId: string | null },
	characterId: string
): Promise<EmploymentResult> {
	if (gebaeude.ownerType === 'CITY') {
		const regionId: string | undefined = await regionOf(gebaeude.id);
		const inhaber = regionId ? await electionService.getHolder(regionId) : undefined;
		if (inhaber?.characterId !== characterId) return { ok: false, reason: 'NOT_IN_OFFICE' };
		return { ok: true };
	}
	if (gebaeude.OwnerCharacterId !== characterId) {
		return { ok: false, reason: 'PLOT_NOT_OWNED' };
	}
	return { ok: true };
}

/**
 * Darf dieser Charakter hier aushängen und entlassen?
 *
 * Dieselbe Frage wie in `darfBestimmen`, nur für die **Anzeige** — und deshalb dieselbe
 * Antwort. Die Gebäudeseite zeigte den Abschnitt „Leute" bis hierher nach ihrer eigenen
 * Regel („gehört mir"), und die war enger als die des Dienstes: Der Bürgermeister durfte
 * die Wache besetzen, aber es gab keinen Knopf dafür. Eine Befugnis, die nur der
 * NPC-Bürgermeister ausüben kann, ist keine.
 */
export async function mayDecideStaff(characterId: string, buildingId: string): Promise<boolean> {
	const gebaeude = await Building.findByPk(buildingId);
	if (!gebaeude) return false;
	return (await darfBestimmen(gebaeude.dataValues, characterId)).ok;
}

/** Den Aushang setzen — oder mit `null` abnehmen. */
export async function offerJob(
	ownerId: string,
	buildingId: string,
	wage: number | null
): Promise<EmploymentResult> {
	const gebaeude = await Building.findByPk(buildingId);
	if (!gebaeude) return { ok: false, reason: 'PLOT_NOT_OWNED' };

	const erlaubt = await darfBestimmen(gebaeude.dataValues, ownerId);
	if (!erlaubt.ok) return erlaubt;
	// **Ein Rohbau sucht keine Gesellen** (5.76). Er sucht Bauleute, und dafür gibt es den
	// Bauauftrag (`repairWage`), der beim Anlegen schon aushängt.
	if (isUnderConstruction(gebaeude.dataValues)) {
		return { ok: false, reason: 'UNDER_CONSTRUCTION' };
	}

	if (wage !== null && (!Number.isInteger(wage) || wage < 1)) {
		return { ok: false, reason: 'NOTHING_TO_DO' };
	}

	await gebaeude.update({ offeredWage: wage });
	return { ok: true };
}

/**
 * Wie viele Stellen dieses Haus hat und wie viele davon besetzt sind.
 *
 * Die Zahl, ohne die ein Aushang eine Behauptung ins Leere ist: Ein Wohnhaus hat keine
 * Stelle, eine Werkstatt der ersten Stufe genau eine — und ist die besetzt, findet auch
 * der schönste Lohn niemanden mehr. Wer aushängt, soll das **vorher** sehen und nicht
 * daran merken, dass wochenlang niemand kommt.
 */
export async function positionCount(building: {
	id: string;
	optionId: number;
	level: number;
}): Promise<{ positions: number; taken: number }> {
	const vorlage = buildingService.getBuildingOption(building.optionId);
	const belegt: number = await Employment.count({ where: { BuildingId: building.id } });
	return { positions: vorlage ? positionsAt(vorlage, building.level) : 0, taken: belegt };
}

/**
 * Hat dieses Haus eine Stelle frei, für die noch kein Lohn aushängt?
 *
 * Beides muss stimmen: Ein Aushang ohne freie Stelle lockt niemanden, eine freie Stelle
 * ohne Aushang findet keinen. Dieselbe Frage stellen der NPC für seinen eigenen Betrieb
 * und der Bürgermeister für die Häuser der Stadt — deshalb steht sie hier und nicht
 * zweimal in den Diensten.
 */
export async function hasUnofferedPosition(building: {
	id: string;
	optionId: number;
	level: number;
	offeredWage: number | null;
}): Promise<boolean> {
	if (building.offeredWage !== null) return false;

	const { positions, taken } = await positionCount(building);
	return positions - taken > 0;
}

/** Eine Stelle antreten. */
export async function takeJob(
	characterId: string,
	buildingId: string,
	/**
	 * Die bisherige Stelle dafür aufgeben (5.99, Punkt 115). In derselben Transaktion: Wer
	 * wechselt, soll nicht zwischen zwei Stellen ohne eine dastehen, wenn die neue doch
	 * nicht zu haben ist.
	 */
	kuendigen = false
): Promise<EmploymentResult> {
	const tick: number = await worldService.currentTick();

	return sequelize.transaction(async (t: Transaction) => {
		const gebaeude = await Building.findByPk(buildingId, { transaction: t, lock: t.LOCK.UPDATE });
		const vorlage = gebaeude
			? buildingService.getBuildingOption(gebaeude.dataValues.optionId)
			: undefined;
		if (!gebaeude || !vorlage) return { ok: false, reason: 'NO_JOB_OFFERED' } as const;
		if (isUnderConstruction(gebaeude.dataValues)) {
			return { ok: false, reason: 'UNDER_CONSTRUCTION' } as const;
		}

		const bewerber = await Character.findByPk(characterId, { transaction: t });
		if (!bewerber) return { ok: false, reason: 'NO_SUCH_PERSON' } as const;
		// **Angetreten wird vor Ort** (0.18.0, Punkt 41).
		if (!(await vorOrt(bewerber.dataValues, buildingId))) {
			return { ok: false, reason: 'WRONG_REGION' } as const;
		}

		// **Der Amtsinhaber tritt keine städtische Stelle an.** Sonst setzte er sich selbst
		// den Höchstsold aus und hobe ihn ab — die Stadtkasse wäre eine zweite Börse. Bei
		// einem privaten Betrieb erledigt das `canTakeJob` über den Eigentümer; ein
		// städtischer hat keinen, also wird hier gefragt, wer das Sagen hat.
		if (gebaeude.dataValues.ownerType === 'CITY') {
			const regionId: string | undefined = await regionOf(buildingId);
			const inhaber = regionId ? await electionService.getHolder(regionId) : undefined;
			if (inhaber?.characterId === characterId) {
				return { ok: false, reason: 'ALREADY_OWNED' } as const;
			}
		}

		const belegt: number = await Employment.count({
			where: { BuildingId: buildingId },
			transaction: t
		});
		const schonAngestellt = await Employment.findOne({
			where: { EmployeeCharacterId: characterId },
			transaction: t
		});

		const geprueft = canTakeJob(
			{
				id: characterId,
				isAdult: ageInYears(bewerber.dataValues.birthTick, tick) >= AGE_OF_MAJORITY,
				hasJob: schonAngestellt !== null && !kuendigen
			},
			{
				ownerId: gebaeude.dataValues.OwnerCharacterId,
				wage: gebaeude.dataValues.offeredWage,
				positions: positionsAt(vorlage, gebaeude.dataValues.level),
				taken: belegt
			}
		);
		if (!geprueft.ok) return geprueft;

		if (schonAngestellt && kuendigen) {
			// Dieselbe Stelle noch einmal antreten ist kein Wechsel.
			if (schonAngestellt.dataValues.BuildingId === buildingId) {
				return { ok: false, reason: 'ALREADY_EMPLOYED' } as const;
			}
			const alterBetrieb: string = schonAngestellt.dataValues.BuildingId;
			const alterChef = await Building.findByPk(alterBetrieb, { transaction: t });
			await schonAngestellt.destroy({ transaction: t });
			await chronicleService.record(
				'JOB_ENDED',
				(await regionOf(alterBetrieb)) ?? null,
				tick,
				{
					subjectId: characterId,
					objectId: alterChef?.dataValues.OwnerCharacterId ?? null,
					buildingId: alterBetrieb,
					detail: 'QUIT'
				},
				t
			);
		}

		await Employment.create(
			{
				EmployeeCharacterId: characterId,
				BuildingId: buildingId,
				// Der vereinbarte Lohn wird festgehalten: Senkt der Eigentümer morgen den
				// Aushang, gilt das für den Nächsten, nicht rückwirkend.
				wagePerActionPoint: gebaeude.dataValues.offeredWage!,
				sinceTick: tick
			},
			{ transaction: t }
		);
		await chronicleService.record(
			'JOB_TAKEN',
			(await regionOf(buildingId)) ?? null,
			tick,
			{
				subjectId: characterId,
				objectId: gebaeude.dataValues.OwnerCharacterId,
				buildingId,
				value: gebaeude.dataValues.offeredWage
			},
			t
		);
		return { ok: true } as const;
	});
}

/**
 * Warum eine Anstellung endet.
 *
 * Die Chronik hält `JOB_ENDED` fest, seit es die Art gibt — nur geschrieben hat sie
 * bisher niemand. Der Unterschied gehört mit hinein: Wer geht, ist eine andere Geschichte
 * als wer gehen muss, und wessen Betrieb unter ihm zur Ruine wurde, eine dritte.
 */
export type EndOfJob = 'QUIT' | 'DISMISSED' | 'GONE' | 'DEATH';

/**
 * Kündigen — von beiden Seiten dieselbe Handlung.
 *
 * Ohne Frist und ohne Abfindung: Wer geht, geht heute. Dass eine Anstellung, die
 * jederzeit folgenlos endet, streng genommen keine Bindung ist, steht als Punkt 33 in
 * `OFFENE_PUNKTE.md` und wartet dort auf die Verhandlung über den Lohn — beides gehört in
 * einen Zug.
 */
export async function endEmployment(
	employeeId: string,
	grund: EndOfJob = 'QUIT'
): Promise<EmploymentResult> {
	const stelle = await Employment.findOne({ where: { EmployeeCharacterId: employeeId } });
	if (!stelle) return { ok: true };

	const buildingId: string = stelle.dataValues.BuildingId;
	await Employment.destroy({ where: { EmployeeCharacterId: employeeId } });

	const gebaeude = await Building.findByPk(buildingId);
	await chronicleService.record(
		'JOB_ENDED',
		(await regionOf(buildingId)) ?? null,
		await worldService.currentTick(),
		{
			subjectId: employeeId,
			objectId: gebaeude?.dataValues.OwnerCharacterId ?? null,
			buildingId,
			detail: grund
		}
	);
	return { ok: true };
}

/**
 * Entlassen: das Gegenstück zur Kündigung, von der anderen Seite des Tisches.
 *
 * Bis hierher wurde ein Arbeitgeber niemanden wieder los — der Lohn lief, bis der andere
 * von sich aus ging. Wer aushängen darf, darf jetzt auch abberufen; es ist dieselbe
 * Befugnis über dasselbe Haus.
 *
 * **Nur aus dem eigenen Haus.** Die Anstellung wird über Person *und* Gebäude gesucht:
 * Sonst entließe ein Kennungswurf den Knecht des Nachbarn.
 */
export async function dismiss(
	ownerId: string,
	buildingId: string,
	employeeId: string
): Promise<EmploymentResult> {
	const gebaeude = await Building.findByPk(buildingId);
	if (!gebaeude) return { ok: false, reason: 'PLOT_NOT_OWNED' };

	const erlaubt = await darfBestimmen(gebaeude.dataValues, ownerId);
	if (!erlaubt.ok) return erlaubt;

	const stelle = await Employment.findOne({
		where: { EmployeeCharacterId: employeeId, BuildingId: buildingId }
	});
	if (!stelle) return { ok: false, reason: 'NO_JOB_OFFERED' };

	return endEmployment(employeeId, 'DISMISSED');
}

export type ShiftResult =
	| { ok: true; wage: number; produced: number; itemId?: string; idle: boolean }
	| { ok: false; reason: ActionFailureReason };

/**
 * Eine Schicht beim Arbeitgeber.
 *
 * Was dabei entsteht, gehört dem Betrieb; was der Angestellte bekommt, ist Lohn. Fehlt
 * das Rezept — etwa in einer Schmiede, die noch keins hat —, bleibt es beim Lohn allein:
 * Der Angestellte hat gearbeitet, auch wenn nichts Greifbares dabei herauskam.
 *
 * **Dasselbe gilt, wenn das Material fehlt oder die Jahreszeit nicht mitspielt** (5.31).
 * Vorher scheiterte die Schicht daran, und der Angestellte hatte den Tag umsonst
 * angetreten — für ein Versäumnis, das nicht seines war. Jetzt steht er trotzdem in der
 * Werkstatt und bekommt seinen Lohn; nur bleibt das Lager leer, und die Rechnung trägt
 * der, der für Arbeit hätte sorgen müssen. Gelernt wird dabei nichts: Übung braucht etwas
 * unter den Händen.
 */
export async function workForEmployer(employeeId: string): Promise<ShiftResult> {
	const tick: number = await worldService.currentTick();

	const stelle = await Employment.findOne({ where: { EmployeeCharacterId: employeeId } });
	if (!stelle) return { ok: false, reason: 'NO_JOB_OFFERED' };

	const gebaeude = await buildingService.getBuilding(stelle.dataValues.BuildingId);
	const vorlage = gebaeude ? buildingService.getBuildingOption(gebaeude.optionId) : undefined;
	// Ein städtisches Gebäude hat keinen Eigentümer und ist trotzdem ein Arbeitgeber —
	// deshalb wird hier nur noch geprüft, ob es das Gebäude überhaupt noch gibt.
	if (!gebaeude || !vorlage) {
		// Der Betrieb ist verschwunden — zur Ruine geworden oder verkauft. Die Stelle
		// endet mit ihm.
		await endEmployment(employeeId, 'GONE');
		return { ok: false, reason: 'NO_JOB_OFFERED' };
	}
	// **Gearbeitet wird vor Ort** (0.18.0): Wer verreist ist, steht nicht an der Werkbank.
	const arbeiter = await Character.findByPk(employeeId);
	if (arbeiter && !(await vorOrt(arbeiter.dataValues, gebaeude.id))) {
		return { ok: false, reason: 'WRONG_REGION' };
	}

	// Angestellte machen das **erste** Erzeugnis des Betriebs: Wer wählt, ist der
	// Eigentümer; wer arbeitet, tut das, wofür der Laden bekannt ist.
	//
	// **Der Hof einer Pacht hat kein eigenes Rezept — seines steht im Boden.** Ein Hof am
	// Mühlenfeld erntet Getreide, derselbe Hof an der Erzgrube bricht Erz. So braucht es
	// weder sechs Vorlagen noch einen zweiten Anstellungsweg für Flächen.
	const boden = vorlage.recipes?.length ? undefined : await abbauFlaeche(gebaeude.plotId);
	const rezept = vorlage.recipes?.[0] ?? boden?.recipe;
	const kosten: number = rezept?.actionPointCost ?? 1;

	// **Die Jahreszeit gilt auch für den Knecht.** Was im Januar am Waldrand nicht wächst,
	// wächst dort auch nicht für Lohn — sonst wäre eine Anstellung der Weg, die
	// Kräutersaison zu umgehen. Sie kostet ihn seit 5.31 aber nicht mehr den Tag: Wer im
	// Januar zur Kräuterfrau bestellt wird, hat sich nicht ausgesucht, wann er kommt.
	const falscheJahreszeit: boolean = Boolean(
		rezept?.seasons && !rezept.seasons.includes(seasonOf(tick))
	);

	return sequelize.transaction(async (t: Transaction) => {
		const angestellter = await characterService.loadForAction(employeeId, tick, t);
		const kasse = await kasseVon(gebaeude.id, gebaeude.ownerCharacterId, t);
		if (!angestellter || !kasse) return { ok: false, reason: 'NO_SUCH_PERSON' } as const;

		// **Erst nachsehen, ob das Lager hergibt, was das Rezept verlangt** — und zwar
		// bevor etwas herausgenommen wird. Sonst wären bei einer fehlenden dritten Zutat
		// die ersten beiden schon verbraucht.
		const zutatenDa: boolean = rezept
			? await tradeService.buildingHasStock(gebaeude.id, rezept.input, t)
			: true;
		const leerlauf: boolean = Boolean(rezept) && (falscheJahreszeit || !zutatenDa);

		const koennen: number = rezept ? await skillService.getLevel(employeeId, rezept.skill, t) : 0;
		// **Der Ausbau zählt auch für den Knecht** — es ist dieselbe Werkstatt. Stünde hier
		// die erste Stufe fest, brächte ein Ausbau dem Betrieb nur etwas, solange der
		// Eigentümer selbst an der Säge steht; wer Leute anstellt, hätte ihn umsonst bezahlt.
		const menge: number = rezept
			? yieldOf(rezept, koennen, { condition: gebaeude.condition, level: gebaeude.level })
			: 0;

		const ergebnis = workShift(
			{
				actionPoints: angestellter.dataValues.actionPoints,
				money: angestellter.dataValues.money
			},
			{ money: kasse.money },
			stelle.dataValues.wagePerActionPoint,
			kosten,
			menge,
			leerlauf
		);
		if (!ergebnis.ok) return ergebnis;

		/** Was der Betrieb an Zehnt aufbringt — wird unten von seiner Kasse abgezogen. */
		let zehntZahlung = 0;

		// Der Ertrag braucht Zutaten aus dem Betriebslager — sonst mahlt niemand. Beim
		// Leerlauf bleibt dieser ganze Absatz aus: Es wird nichts verbraucht, nichts
		// hergestellt, nichts gelernt und nichts verzehntet. Nur der Lohn läuft.
		if (rezept && !leerlauf) {
			for (const zutat of rezept.input) {
				await tradeService.changeBuildingStock(gebaeude.id, zutat.itemId, -zutat.quantity, t);
			}
			// **Auch der Knecht zahlt den Zehnt.** Er trifft die Ernte und nicht den
			// Erntenden — sonst wäre eine Handvoll Angestellter der Weg, ihn zu umgehen,
			// und der Satz, den die Stadt beschließt, gälte nur für die, die selbst
			// aufs Feld gehen. Wie bei der eigenen Ernte geht er in Münzen an die Stadt:
			// Die Stadtkasse ist ein Betrag, kein Kornspeicher.
			const zehnt: number = boden
				? titheOn(menge, await lawService.rate(boden.regionId, 'TITHE', t))
				: 0;

			// **Die ganze Ernte geht ins Lager, und der Betrieb zahlt den Zehnt in Münzen**
			// (5.83, Punkt 108). Bis hierher wurde die Ware abgezogen **und** der Stadt der
			// Gegenwert gutgeschrieben — Geld aus dem Nichts. Zahlen muss der **Arbeitgeber**:
			// In sein Lager fällt der Ertrag, ihm gehört die Pacht, und der Knecht bekommt
			// seinen Lohn ungeschmälert. Wer nicht kann, zahlt, was nach dem Lohn übrig ist
			// — dieselbe Regel wie bei der Grundsteuer.
			await tradeService.changeBuildingStock(gebaeude.id, rezept.outputItemId, menge, t);
			await skillService.addPractice(employeeId, rezept.skill, kosten, t);

			if (zehnt > 0 && boden) {
				const schuld: number = zehnt * (getItemTemplate(rezept.outputItemId)?.basePrice ?? 0);
				zehntZahlung = Math.max(0, Math.min(schuld, ergebnis.employerMoney));
				await treasuryService.einnehmen(boden.regionId, zehntZahlung, 'TITHE', t);
			}
		}

		await angestellter.update(
			{
				actionPoints: angestellter.dataValues.actionPoints - kosten,
				money: ergebnis.employeeMoney
			},
			{ transaction: t }
		);
		// Lohn und Zehnt in einem Zug: `zahle` setzt den Rest, nicht die Differenz.
		await kasse.zahle(ergebnis.employerMoney - zehntZahlung, t);

		return {
			ok: true,
			wage: ergebnis.wage,
			produced: ergebnis.produced,
			itemId: rezept?.outputItemId,
			idle: ergebnis.idle
		} as const;
	});
}

// --- Anzeigen ------------------------------------------------------------------------

export interface JobOnList {
	buildingId: string;
	buildingName: string;
	/** Welche Art Betrieb — damit ein NPC fragen kann, ob seine Ware knapp ist (5.99). */
	optionId: number;
	wage: number;
	free: number;
	employerName: string;
	/**
	 * Was der Arbeitgeber gerade hat — beim städtischen Betrieb die Stadtkasse (5.99).
	 *
	 * Ein Stand, keine Zusage: Wer wechselt, soll wissen, ob der Lohn eine Weile kommt.
	 */
	employerMoney: number;
}

/**
 * Was in dieser Stadt an Stellen offensteht.
 *
 * `haeuser` sind die Häuser der Stadt, wenn der Aufrufer sie schon in der Hand hält — die
 * Lageaufnahme eines NPC tut das immer (Punkt 67).
 */
export async function getOpenJobs(
	regionId: string,
	seekerId?: string,
	haeuser?: Awaited<ReturnType<typeof buildingService.getBuildingsInRegion>>
): Promise<JobOnList[]> {
	const gebaeude = haeuser ?? (await buildingService.getBuildingsInRegion(regionId));

	// **Belegung, Arbeitgeber und Namen je in einem Zug** (Punkt 67). Vorher kostete jede
	// ausgeschriebene Stelle eine Zählung, einen Arbeitgeber und dessen Namen einzeln — und
	// jeder Einwohner fragt in jeder Lageaufnahme danach.
	//
	// **Wo gerade gebaut wird, ist keine Stelle zu haben** (0.14.1). Ein Ausbau macht aus der
	// laufenden Werkstatt eine Baustelle, ihr Aushang bleibt aber hängen — für danach. Bis
	// hierher stand sie deshalb weiter in dieser Liste, `takeJob` wies jeden mit
	// `UNDER_CONSTRUCTION` ab, und alle ohne Stelle versuchten es jeden Tick aufs Neue: in
	// 500 Ticks 1795 bis 2517 vergebliche Anläufe, auch von Zimmerleuten, die derweil kein
	// Brett sägten.
	const ausgeschrieben = gebaeude.filter(
		(eintrag) => eintrag.offeredWage !== null && !isUnderConstruction(eintrag)
	);
	const belegung = new Map<string, number>();
	const arbeitgeber = new Map<string, Awaited<ReturnType<typeof Character.findAll>>[number]>();
	let namen = new Map<string, string>();
	if (ausgeschrieben.length > 0) {
		const vertraege = await Employment.findAll({
			where: { BuildingId: { [Op.in]: ausgeschrieben.map((eintrag) => eintrag.id) } },
			attributes: ['BuildingId']
		});
		for (const vertrag of vertraege) {
			const id: string = vertrag.dataValues.BuildingId;
			belegung.set(id, (belegung.get(id) ?? 0) + 1);
		}
		const chefIds: string[] = ausgeschrieben
			.map((eintrag) => eintrag.ownerCharacterId)
			.filter((id): id is string => id !== null);
		if (chefIds.length > 0) {
			for (const chef of await Character.findAll({ where: { id: { [Op.in]: chefIds } } })) {
				arbeitgeber.set(chef.dataValues.id, chef);
			}
			namen = await nameService.displayNames(chefIds);
		}
	}

	const stellen: JobOnList[] = [];
	for (const eintrag of ausgeschrieben) {
		if (eintrag.offeredWage === null) continue;
		if (eintrag.ownerCharacterId !== null && eintrag.ownerCharacterId === seekerId) continue;

		const vorlage = buildingService.getBuildingOption(eintrag.optionId);
		if (!vorlage) continue;

		const belegt: number = belegung.get(eintrag.id) ?? 0;
		const frei: number = positionsAt(vorlage, eintrag.level) - belegt;
		if (frei <= 0) continue;

		const chef = eintrag.ownerCharacterId
			? (arbeitgeber.get(eintrag.ownerCharacterId) ?? null)
			: null;
		const stadtId: string | undefined = eintrag.ownerCharacterId
			? undefined
			: await regionOf(eintrag.id);
		const stadtkasse: number = stadtId
			? ((await Region.findByPk(stadtId))?.dataValues.treasury ?? 0)
			: 0;
		stellen.push({
			buildingId: eintrag.id,
			buildingName: eintrag.name,
			optionId: eintrag.optionId,
			wage: eintrag.offeredWage,
			employerMoney: chef ? chef.dataValues.money : stadtkasse,
			free: frei,
			// Bei einem staedtischen Betrieb ist die Stadt der Arbeitgeber, kein Mensch.
			// Sonst steht dort ein Name mit Haus (5.10): Bei wem man in Dienst tritt, ist
			// eine Frage der Familie.
			employerName: chef
				? (namen.get(chef.dataValues.id) ?? 'jemand')
				: eintrag.ownerCharacterId
					? 'jemand'
					: 'der Stadt'
		});
	}
	return stellen.sort((a, b) => b.wage - a.wage);
}

/** Die eigene Stelle — für die Charakterseite. */
export async function getJobOf(
	characterId: string
): Promise<{ buildingId: string; buildingName: string; wage: number } | undefined> {
	const stelle = await Employment.findOne({ where: { EmployeeCharacterId: characterId } });
	if (!stelle) return undefined;

	const gebaeude = await Building.findByPk(stelle.dataValues.BuildingId);
	return {
		buildingId: stelle.dataValues.BuildingId,
		buildingName: gebaeude?.dataValues.name ?? 'einem Betrieb',
		wage: stelle.dataValues.wagePerActionPoint
	};
}

/** Wer hier arbeitet — für die Gebäudeseite. */
export async function getStaff(
	buildingId: string
): Promise<{ id: string; name: string; wage: number }[]> {
	const stellen = await Employment.findAll({ where: { BuildingId: buildingId } });

	// Eine Belegschaft ist eine Reihe Fremder nebeneinander — da gehört der Nachname dazu
	// (5.10).
	const namen = await nameService.displayNames(
		stellen.map((s) => s.dataValues.EmployeeCharacterId)
	);

	const leute: { id: string; name: string; wage: number }[] = [];
	for (const stelle of stellen) {
		const person = await Character.findByPk(stelle.dataValues.EmployeeCharacterId);
		if (!person) continue;
		leute.push({
			id: person.dataValues.id,
			name: namen.get(person.dataValues.id) ?? person.dataValues.firstName,
			wage: stelle.dataValues.wagePerActionPoint
		});
	}
	return leute;
}

/** Die Jahreszeit gehört zur Schicht, sobald ein Rezept sie verlangt. */
export function currentSeason(tick: number) {
	return seasonOf(tick);
}

/** In welcher Stadt ein Gebäude steht — über sein Grundstück. */
/** Ist er in der Stadt, zu der dieses Haus gehört? Ein Hof im Umland gehört zu seiner Stadt. */
async function vorOrt(
	person: Parameters<typeof characterService.whereabouts>[0],
	buildingId: string
): Promise<boolean> {
	const region: string | undefined = await regionOf(buildingId);
	if (!region) return true;
	return (await regionService.cityOf(region)) === characterService.whereabouts(person);
}

async function regionOf(buildingId: string): Promise<string | undefined> {
	const gebaeude = await Building.findByPk(buildingId);
	if (!gebaeude?.dataValues.PlotId) return undefined;
	const grundstueck = await Plot.findByPk(gebaeude.dataValues.PlotId);
	return grundstueck?.dataValues.RegionId;
}

/**
 * Die Kasse, aus der ein Arbeitgeber zahlt.
 *
 * Ein privater Betrieb zahlt aus der Kasse seines Eigentümers, ein städtischer aus der
 * Stadtkasse. Beides ist derselbe Vorgang mit derselben Regel — **wer nicht zahlen kann,
 * dessen Schicht findet nicht statt** —, nur steht das Geld an einer anderen Stelle. Ohne
 * diese Unterscheidung müsste die Stadt einen eigenen Anstellungsweg bekommen, und
 * spätestens beim zweiten öffentlichen Arbeitgeber liefen die beiden auseinander.
 */
export interface Arbeitgeberkasse {
	money: number;
	zahle: (rest: number, t: Transaction) => Promise<void>;
}

/**
 * Exportiert seit 5.24: Auch die **Tagelöhnerei** zahlt aus einer echten Kasse, und sie
 * läuft über `buildingActionService`. Zwei Fassungen derselben Frage — wer zahlt hier? —
 * gingen mit der Zeit auseinander; genau das ist bei der Stellensuche schon einmal
 * passiert (`hasUnofferedPosition`, 5.14).
 */
export async function kasseVon(
	buildingId: string,
	ownerCharacterId: string | null,
	t: Transaction
): Promise<Arbeitgeberkasse | undefined> {
	if (ownerCharacterId) {
		const chef = await Character.findByPk(ownerCharacterId, {
			transaction: t,
			lock: t.LOCK.UPDATE
		});
		if (!chef) return undefined;
		return {
			money: chef.dataValues.money,
			zahle: async (rest, transaction) => {
				await chef.update({ money: rest }, { transaction });
			}
		};
	}

	const regionId: string | undefined = await regionOf(buildingId);
	if (!regionId) return undefined;
	const stadt = await Region.findByPk(regionId, { transaction: t, lock: t.LOCK.UPDATE });
	if (!stadt || stadt.dataValues.treasury === null) return undefined;

	const bestand: number = stadt.dataValues.treasury;
	return {
		money: bestand,
		// **Was hier abfließt, ist Lohn** — und zwar an einen Menschen: Tagelohn an einem
		// städtischen Bau, Sold der Wache, Schicht in der städtischen Schmiede. Der Betrag
		// ergibt sich aus dem Rest, weil die Lohnrechnung ihn so zurückgibt; gebucht wird
		// er als das, was er ist (Punkt 101).
		zahle: async (rest, transaction) => {
			await treasuryService.ausgeben(regionId, bestand - rest, 'WAGE', transaction);
		}
	};
}
