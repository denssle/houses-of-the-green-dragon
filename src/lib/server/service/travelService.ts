import { Op } from 'sequelize';
import { Character } from '$lib/db/model/character';
import { Region } from '$lib/db/model/region';
import { Tile } from '$lib/db/model/tile';
import { hexDistance } from '$lib/game/hex.logic';
import { travelProblem, travelTicks, type TravelProblem } from '$lib/game/travel.logic';
import * as characterService from '$lib/server/service/characterService';
import * as worldService from '$lib/server/service/worldService';

/**
 * **Wie weit zwei Orte auseinander liegen**, in Kacheln — von Rand zu Rand. Eine Stadt kann
 * seit 0.13.0 mehrere Kacheln belegen; gemessen wird zwischen den nächsten beiden.
 */
async function abstand(von: string, nach: string): Promise<number | undefined> {
	const kacheln = await Tile.findAll({
		where: { RegionId: { [Op.in]: [von, nach] } },
		attributes: ['q', 'r', 'RegionId']
	});
	const hier = kacheln.filter((k) => k.dataValues.RegionId === von).map((k) => k.dataValues);
	const dort = kacheln.filter((k) => k.dataValues.RegionId === nach).map((k) => k.dataValues);
	if (hier.length === 0 || dort.length === 0) return undefined;
	return Math.min(...hier.flatMap((a) => dort.map((b) => hexDistance(a, b))));
}

export interface Destination {
	id: string;
	name: string;
	/** Wie viele Stunden der Weg dauert. */
	ticks: number;
	isHome: boolean;
}

/** Wohin er von hier aus reisen kann — alle anderen Orte, die nächsten zuerst. */
export async function getDestinations(characterId: string): Promise<Destination[]> {
	const person = await Character.findByPk(characterId);
	if (!person || person.dataValues.TravelDestinationId !== null) return [];
	const hier: string = characterService.whereabouts(person.dataValues);
	const orte = await Region.findAll({ where: { type: 'CITY' }, attributes: ['id', 'name'] });
	const ziele: Destination[] = [];
	for (const ort of orte) {
		if (ort.dataValues.id === hier) continue;
		const weite: number | undefined = await abstand(hier, ort.dataValues.id);
		if (weite === undefined) continue;
		ziele.push({
			id: ort.dataValues.id,
			name: ort.dataValues.name,
			ticks: travelTicks(weite),
			isHome: ort.dataValues.id === person.dataValues.RegionId
		});
	}
	return ziele.sort((a, b) => a.ticks - b.ticks || a.name.localeCompare(b.name));
}

export type TravelResult =
	| { ok: true; arrivalTick: number }
	| { ok: false; reason: TravelProblem | 'NO_SUCH_PERSON' };

/**
 * **Aufbrechen** (0.18.0). Der Aufenthalt bleibt der Ort, von dem er kam, bis er ankommt —
 * `whereabouts` sagt in der Zwischenzeit „unterwegs". Stirbt er auf dem Weg, steht als Sterbeort
 * der, von dem er aufbrach.
 */
export async function startTravel(
	characterId: string,
	destinationId: string
): Promise<TravelResult> {
	const person = await Character.findByPk(characterId);
	if (!person) return { ok: false, reason: 'NO_SUCH_PERSON' };
	const ziel = await Region.findByPk(destinationId);
	const hier: string = characterService.whereabouts(person.dataValues);
	const problem = travelProblem({
		alive: person.dataValues.deathTick === null,
		traveling: person.dataValues.TravelDestinationId !== null,
		here: hier,
		destination: destinationId,
		destinationIsTown: ziel?.dataValues.type === 'CITY'
	});
	if (problem) return { ok: false, reason: problem };

	const weite: number | undefined = await abstand(hier, destinationId);
	if (weite === undefined) return { ok: false, reason: 'NO_SUCH_PLACE' };
	const ankunft: number = (await worldService.currentTick()) + travelTicks(weite);
	await person.update({ TravelDestinationId: destinationId, travelArrivalTick: ankunft });
	return { ok: true, arrivalTick: ankunft };
}

/**
 * **Wer jetzt ankommt** (0.18.0) — einmal je Takt, vor allem anderen: Wer zur vollen Stunde
 * eintrifft, soll in dieser Stunde schon am Markt stehen können.
 */
export async function arrive(tick: number): Promise<number> {
	const reisende = await Character.findAll({
		where: { TravelDestinationId: { [Op.ne]: null }, travelArrivalTick: { [Op.lte]: tick } }
	});
	for (const reisender of reisende) {
		await reisender.update({
			LocationRegionId: reisender.dataValues.TravelDestinationId,
			TravelDestinationId: null,
			travelArrivalTick: null
		});
	}
	return reisende.length;
}
