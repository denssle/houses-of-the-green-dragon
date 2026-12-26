import { randomUUID } from 'node:crypto';
import { Op } from 'sequelize';
import { Character } from '$lib/db/model/character';
import { Candidacy, Election } from '$lib/db/model/election';
import { Inventory } from '$lib/db/model/inventory';
import { Building } from '$lib/db/model/building';
import { Lease } from '$lib/db/model/lease';
import { Plot } from '$lib/db/model/plot';
import { Region } from '$lib/db/model/region';
import { Tile } from '$lib/db/model/tile';
import { seedCity, type CityBlueprint } from '$lib/db/seed';
import { TERM_TICKS } from '$lib/game/election.logic';
import type { Hex } from '$lib/game/hex.logic';
import { AGE_OF_MAJORITY, ageInYears } from '$lib/game/time';
import {
	FOUNDING_MONEY,
	chooseVolunteers,
	founderProblem,
	foundingSites,
	nameProblem,
	siteProblem,
	type FounderProblem,
	type NameProblem,
	type SiteProblem,
	type SiteTile
} from '$lib/game/village.logic';
import * as chronicleService from '$lib/server/service/chronicleService';
import * as buildingService from '$lib/server/service/buildingService';
import * as electionService from '$lib/server/service/electionService';
import * as employmentService from '$lib/server/service/employmentService';
import * as worldService from '$lib/server/service/worldService';

/** Der Platz in der Mitte. Rathaus und Markt stehen an 1 und 2, der Gründer baut auf 3. */
const DORFPLATZ = 'Dorfplatz';
/**
 * **Eine zweite Gasse für die, die mitziehen** (0.17.0). Mit dem Dorfplatz allein blieb nach
 * Rathaus, Markt und Gründer genau ein Grundstück — für fünf bis acht Leute.
 */
const DORFSTRASSE = 'Dorfstraße';
const GRUENDERPLATZ = `${DORFPLATZ} 3`;

/**
 * **Die Blaupause eines Dorfes** — dieselbe Form wie Grünau, nur klein (0.16.0).
 *
 * - **Ein Platz mit vier Grundstücken.** Rathaus und Markt stehen von Anfang an: ohne Rathaus
 *   kein Schulze und keine Kasse, die jemand verwaltet, ohne Markt kein Handel. Schmiede,
 *   Unterkunft und Waisenhaus hat ein Dorf nicht — das ist der Unterschied zur Stadt.
 * - **Ein Acker und ein Stück Wald** im Ring darum: Korn fürs Brot, Holz für die Häuser. Was
 *   fehlt (Stein, Erz, Wolle, Kräuter), kommt später aus dem Umland, das der Schulze
 *   erschließen lässt, oder aus der Stadt.
 * - **Keine Bevölkerung.** Wer da wohnt, ist mit dem Gründer gekommen.
 */
export function villageBlueprint(name: string, lage: Hex): CityBlueprint {
	return {
		name,
		lage,
		gassen: [DORFPLATZ, DORFSTRASSE],
		umland: [
			{ name: `Acker bei ${name}`, type: 'FIELD', resource: 'GRAIN', distance: 1, flaechen: 2 },
			{ name: `Wald bei ${name}`, type: 'FOREST', resource: 'WOOD', distance: 1, flaechen: 1 }
		],
		stadtgebaeude: [
			{ optionId: 0, name: 'Rathaus', adresse: `${DORFPLATZ} 1` },
			{ optionId: 6, name: 'Marktplatz', adresse: `${DORFPLATZ} 2` }
		],
		bevoelkerung: [],
		// Die Kasse füllt der Gründer, nicht die Welt (`FOUNDING_MONEY`).
		kasse: 0
	};
}

/** Die Karte, wie `village.logic` sie braucht. */
async function kartenlage(): Promise<SiteTile[]> {
	const [kacheln, staedte] = await Promise.all([
		Tile.findAll({ attributes: ['q', 'r', 'terrain', 'RegionId'] }),
		Region.findAll({ where: { type: 'CITY' }, attributes: ['id'] })
	]);
	const stadtIds = new Set<string>(staedte.map((s) => s.dataValues.id));
	return kacheln.map((k) => ({
		q: k.dataValues.q,
		r: k.dataValues.r,
		terrain: k.dataValues.terrain,
		taken: k.dataValues.RegionId !== null,
		town: k.dataValues.RegionId !== null && stadtIds.has(k.dataValues.RegionId)
	}));
}

/** Wo man heute gründen könnte — für die Karte. */
export async function getFoundingSites(): Promise<Hex[]> {
	return foundingSites(await kartenlage());
}

export interface FounderStatus {
	problem: FounderProblem | undefined;
	money: number;
	bread: number;
	planks: number;
}

/** Was einem zum Gründen noch fehlt — für die Karte, ehe er es versucht. */
export async function founderStatus(characterId: string): Promise<FounderStatus | undefined> {
	const person = await Character.findByPk(characterId);
	if (!person) return undefined;
	const tick: number = await worldService.currentTick();
	const vorrat = await Inventory.findAll({
		where: { CharacterId: characterId, itemId: { [Op.in]: ['BREAD', 'PLANK'] } }
	});
	const menge = (itemId: string): number =>
		vorrat
			.filter((posten) => posten.dataValues.itemId === itemId)
			.reduce((summe, posten) => summe + posten.dataValues.quantity, 0);
	const status = {
		money: person.dataValues.money,
		bread: menge('BREAD'),
		planks: menge('PLANK')
	};
	return {
		...status,
		problem: founderProblem({
			...status,
			isPlayer: person.dataValues.role === 'PLAYER',
			isAdult: ageInYears(person.dataValues.birthTick, tick) >= AGE_OF_MAJORITY,
			alive: person.dataValues.deathTick === null,
			hasFounded: (await Region.count({ where: { FounderCharacterId: characterId } })) > 0
		})
	};
}

export type FoundingResult =
	| { ok: true; regionId: string }
	| { ok: false; reason: FounderProblem | SiteProblem | NameProblem | 'NAME_TAKEN' | 'NOT_FOUND' };

/**
 * **Ein Dorf gründen** (0.16.0, Punkt 119).
 *
 * In dieser Folge, und erst alles prüfen, dann anlegen — ein halb gegründetes Dorf wäre
 * schlimmer als keines:
 *
 * 1. Der Gründer, der Platz und der Name.
 * 2. Das Dorf aus der Blaupause (`seedCity`, dieselbe Stelle, die Grünau anlegt).
 * 3. Das Geld wandert in die Dorfkasse, der dritte Platz am Dorfplatz an den Gründer.
 * 4. Er zieht um, und mit ihm, wer zu ihm gehört: der Ehepartner und die Kinder, die noch nicht
 *    erwachsen sind. Eine Anstellung in der alten Stadt endet, das Dach dort auch — sein Haus
 *    und seine Betriebe bleiben ihm, verwalten lassen sie sich von fern vorerst nicht.
 *    **Dazu Freiwillige** (0.17.0, `chooseVolunteers`): bis zu acht mutige Erwachsene ohne Besitz
 *    aus der alten Stadt, samt ihren kleinen Kindern.
 * 5. Er ist Schulze: eine abgeschlossene Wahl mit ihm als einzigem Bewerber, eine volle
 *    Amtszeit lang. Danach wird gewählt wie überall.
 */
export async function foundVillage(
	characterId: string,
	name: string,
	lage: Hex
): Promise<FoundingResult> {
	const status = await founderStatus(characterId);
	if (!status) return { ok: false, reason: 'NOT_FOUND' };
	if (status.problem) return { ok: false, reason: status.problem };

	const ortsname: string = name.trim();
	const namensfehler = nameProblem(ortsname);
	if (namensfehler) return { ok: false, reason: namensfehler };
	if (await Region.findOne({ where: { name: ortsname } })) {
		return { ok: false, reason: 'NAME_TAKEN' };
	}

	const platzfehler = siteProblem(lage, await kartenlage());
	if (platzfehler) return { ok: false, reason: platzfehler };

	const tick: number = await worldService.currentTick();
	const gruender = (await Character.findByPk(characterId))!;
	const alteStadt: string = gruender.dataValues.RegionId;

	const dorfId: string = await seedCity(villageBlueprint(ortsname, lage), tick);
	await Region.update(
		{ treasury: FOUNDING_MONEY, FounderCharacterId: characterId, foundedTick: tick },
		{ where: { id: dorfId } }
	);
	await Character.decrement('money', { by: FOUNDING_MONEY, where: { id: characterId } });
	await Plot.update(
		{ ownerType: 'CHARACTER', OwnerCharacterId: characterId },
		{ where: { RegionId: dorfId, address: GRUENDERPLATZ } }
	);

	// Wer mitzieht: er, der Ehepartner und die eigenen Kinder unter der Volljährigkeit.
	const kinder = await Character.findAll({
		where: {
			deathTick: null,
			RegionId: alteStadt,
			[Op.or]: [{ motherId: characterId }, { fatherId: characterId }]
		}
	});
	const mitziehende: string[] = [
		characterId,
		...(gruender.dataValues.spouseId ? [gruender.dataValues.spouseId] : []),
		...kinder
			.filter((kind) => ageInYears(kind.dataValues.birthTick, tick) < AGE_OF_MAJORITY)
			.map((kind) => kind.dataValues.id)
	];
	const freiwillige: string[] = await freiwilligeAus(alteStadt, mitziehende, tick);
	mitziehende.push(...freiwillige);
	for (const id of mitziehende) {
		await employmentService.endEmployment(id, 'QUIT');
	}
	await Character.update(
		{
			RegionId: dorfId,
			LocationRegionId: dorfId,
			// Wer gerade unterwegs war, ist jetzt angekommen — im eigenen Dorf (0.18.0).
			TravelDestinationId: null,
			travelArrivalTick: null,
			HomeBuildingId: null,
			arrivedTick: tick
		},
		{ where: { id: { [Op.in]: mitziehende }, deathTick: null } }
	);

	const wahlId: string = randomUUID();
	await Election.create({
		id: wahlId,
		RegionId: dorfId,
		office: 'MAYOR',
		openedTick: tick,
		closesTick: tick,
		termEndsTick: tick + TERM_TICKS,
		closed: true
	});
	await Candidacy.create({ ElectionId: wahlId, CharacterId: characterId, standingSinceTick: tick });

	// Wer mitkam, ist im Dorf angekommen — wie ein Zuzügler, nur aus der Nachbarschaft.
	for (const id of freiwillige) {
		await chronicleService.record('ARRIVED', dorfId, tick, { subjectId: id });
	}

	// Zweimal: in der Chronik des Dorfes die erste Zeile, in der der alten Stadt der Abschied.
	for (const ort of [dorfId, alteStadt]) {
		await chronicleService.record('VILLAGE_FOUNDED', ort, tick, {
			subjectId: characterId,
			dynastyId: gruender.dataValues.DynastyId,
			detail: ortsname
		});
	}

	return { ok: true, regionId: dorfId };
}

/**
 * **Die Freiwilligen aus der alten Stadt** (0.17.0) — die Erwachsenen aus `chooseVolunteers` und
 * ihre Kinder unter sechzehn. Wer schon mit dem Gründer zieht, steht nicht noch einmal zur Wahl.
 */
async function freiwilligeAus(
	stadtId: string,
	schonDabei: string[],
	tick: number
): Promise<string[]> {
	const leute = await Character.findAll({
		where: { RegionId: stadtId, deathTick: null, id: { [Op.notIn]: schonDabei } }
	});
	const ids: string[] = leute.map((p) => p.dataValues.id);
	if (ids.length === 0) return [];

	const [haeuser, pachten, amt] = await Promise.all([
		Building.findAll({
			where: { OwnerCharacterId: { [Op.in]: ids } },
			attributes: ['OwnerCharacterId', 'optionId']
		}),
		Lease.findAll({ where: { CharacterId: { [Op.in]: ids } }, attributes: ['CharacterId'] }),
		electionService.getHolder(stadtId)
	]);
	// Ein Wohnhaus hält niemanden; ein Betrieb oder eine Pacht schon.
	const istWohnhaus = (optionId: number): boolean =>
		buildingService.getBuildingOption(optionId)?.type === 'RESIDENCE';
	const sesshaft = new Set<string>([
		...haeuser
			.filter((h) => !istWohnhaus(h.dataValues.optionId))
			.map((h) => h.dataValues.OwnerCharacterId!),
		...pachten.map((l) => l.dataValues.CharacterId)
	]);
	const hausbesitzer = new Set<string>(
		haeuser
			.filter((h) => istWohnhaus(h.dataValues.optionId))
			.map((h) => h.dataValues.OwnerCharacterId!)
	);

	const erwachsene: string[] = chooseVolunteers(
		leute.map((p) => ({
			id: p.dataValues.id,
			spouseId: p.dataValues.spouseId,
			isAdult: ageInYears(p.dataValues.birthTick, tick) >= AGE_OF_MAJORITY,
			isNpc: p.dataValues.role === 'NPC',
			isSettled: sesshaft.has(p.dataValues.id),
			ownsHome: hausbesitzer.has(p.dataValues.id),
			holdsOffice: amt?.characterId === p.dataValues.id,
			courage: p.dataValues.courage
		}))
	);
	const dabei = new Set<string>(erwachsene);
	const kinder: string[] = leute
		.filter(
			(p) =>
				ageInYears(p.dataValues.birthTick, tick) < AGE_OF_MAJORITY &&
				((p.dataValues.motherId !== null && dabei.has(p.dataValues.motherId)) ||
					(p.dataValues.fatherId !== null && dabei.has(p.dataValues.fatherId)))
		)
		.map((p) => p.dataValues.id);
	return [...erwachsene, ...kinder];
}
