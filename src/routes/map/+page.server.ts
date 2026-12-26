import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import * as mapService from '$lib/server/service/mapService';
import * as villageService from '$lib/server/service/villageService';
import {
	FOUNDING_BREAD,
	FOUNDING_MONEY,
	FOUNDING_PLANKS,
	type FounderProblem,
	type NameProblem,
	type SiteProblem
} from '$lib/game/village.logic';

/**
 * Die Karte (0.12.0, Punkt 31). **Steht wie die Chronik auch Gästen offen** — sie zeigt die
 * Welt, nicht den eigenen Stand.
 *
 * Seit 0.16.0 gründet man hier auch ein Dorf: Wer angemeldet ist, sieht die freien Plätze und
 * was ihm zum Gründen noch fehlt.
 */
export const load: PageServerLoad = async ({ locals }) => {
	const character = locals.currentCharacter;
	return {
		tiles: await mapService.getMap(),
		homeRegionId: character?.regionId ?? null,
		founding: character
			? {
					sites: await villageService.getFoundingSites(),
					status: await villageService.founderStatus(character.id),
					needs: { money: FOUNDING_MONEY, bread: FOUNDING_BREAD, planks: FOUNDING_PLANKS }
				}
			: null
	};
};

const GRUENDE: Record<
	FounderProblem | SiteProblem | NameProblem | 'NAME_TAKEN' | 'NOT_FOUND',
	string
> = {
	NOT_A_PLAYER: 'Gründen können vorerst nur Spieler.',
	TOO_YOUNG: 'Dafür bist du noch zu jung.',
	DEAD: 'Wer gestorben ist, gründet nichts mehr.',
	ALREADY_FOUNDED: 'Ein Dorf gründet man einmal im Leben — du hast es schon getan.',
	NOT_ENOUGH_MONEY: `Für die Dorfkasse brauchst du ${FOUNDING_MONEY} Münzen.`,
	NOT_ENOUGH_BREAD: `Nimm ${FOUNDING_BREAD} Brote Proviant mit — bis der Acker trägt, dauert es.`,
	NOT_ENOUGH_PLANKS: `Für dein erstes Haus brauchst du ${FOUNDING_PLANKS} Bretter im Gepäck.`,
	OFF_MAP: 'Dort endet die Welt — das Umland läge im Nichts.',
	WATER: 'Auf dem Wasser lässt sich nicht siedeln.',
	TAKEN: 'Dort oder gleich daneben ist schon jemand.',
	TOO_CLOSE: 'Zu nah an einer Stadt — dem Umland fehlte der Platz.',
	EMPTY: 'Gib dem Dorf einen Namen.',
	TOO_LONG: 'So lang heißt kein Dorf — höchstens dreißig Zeichen.',
	INVALID: 'Ein Ortsname besteht aus Buchstaben, Leerzeichen und Bindestrichen.',
	NAME_TAKEN: 'So heißt schon ein Ort.',
	NOT_FOUND: 'Dich gibt es nicht — oder nicht mehr.'
};

export const actions = {
	found: async ({ request, locals }) => {
		if (!locals.currentCharacter) return fail(401, { message: 'Nicht angemeldet' });
		const formular = await request.formData();
		const q = Number(formular.get('q'));
		const r = Number(formular.get('r'));
		const name = formular.get('name')?.toString() ?? '';
		if (!Number.isInteger(q) || !Number.isInteger(r)) {
			return fail(400, { message: 'Wo soll das Dorf stehen?' });
		}
		const ergebnis = await villageService.foundVillage(locals.currentCharacter.id, name, { q, r });
		if (!ergebnis.ok) return fail(400, { message: GRUENDE[ergebnis.reason] });
		return { founded: name.trim() };
	}
} satisfies Actions;
