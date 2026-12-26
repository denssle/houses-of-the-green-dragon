import { randomUUID } from 'node:crypto';
import { beforeAll, describe, expect, it } from 'vitest';
import { sequelize } from '$lib/db/sequelize';
import '$lib/db/db';
import { Building } from '$lib/db/model/building';
import { Character } from '$lib/db/model/character';
import { Inventory } from '$lib/db/model/inventory';
import { World } from '$lib/db/model/world';
import { WORLD_ID } from '$lib/db/attributes/world.attributes';
import { findStartRegionId, seedWorld } from '$lib/db/seed';
import { seededRoll } from '$lib/game/testRoll';
import { TICKS_PER_YEAR } from '$lib/game/time';
import { FOUNDING_BREAD, FOUNDING_MONEY, FOUNDING_PLANKS } from '$lib/game/village.logic';
import * as characterService from '$lib/server/service/characterService';
import * as tradeService from '$lib/server/service/tradeService';
import * as travelService from '$lib/server/service/travelService';
import * as villageService from '$lib/server/service/villageService';

/** **Reisen** (0.18.0, Punkt 41) — vom Dorf in die Stadt und zurück. */

let jetzt: number;
let gruenauId: string;
let dorfId: string;
let reisende: string;
let angebotId: string;

async function person(role: 'PLAYER' | 'NPC', money: number): Promise<string> {
	const id = randomUUID();
	await Character.create({
		id,
		firstName: 'Testperson',
		role,
		gender: 'FEMALE',
		birthTick: jetzt - 30 * TICKS_PER_YEAR,
		lastTickProcessed: jetzt,
		lastNeedTick: jetzt,
		RegionId: gruenauId,
		money,
		actionPoints: 20
	});
	return id;
}

beforeAll(async () => {
	await sequelize.sync({ force: true });
	await seedWorld(seededRoll(3));
	jetzt = (await World.findByPk(WORLD_ID))!.dataValues.currentTick;
	gruenauId = await findStartRegionId();

	reisende = await person('PLAYER', FOUNDING_MONEY + 100);
	await Inventory.create({ CharacterId: reisende, itemId: 'BREAD', quantity: FOUNDING_BREAD });
	await Inventory.create({ CharacterId: reisende, itemId: 'PLANK', quantity: FOUNDING_PLANKS });
	const gegruendet = await villageService.foundVillage(
		reisende,
		'Reisedorf',
		(await villageService.getFoundingSites())[0]
	);
	if (!gegruendet.ok) throw new Error(gegruendet.reason);
	dorfId = gegruendet.regionId;

	// Am Markt in Grünau liegt Brot.
	const baeckerin = await person('NPC', 20);
	await Inventory.create({ CharacterId: baeckerin, itemId: 'BREAD', quantity: 5 });
	const markt = await Building.findOne({ where: { name: 'Marktplatz', ownerType: 'CITY' } });
	const gestellt = await tradeService.placeOffer(baeckerin, markt!.dataValues.id, 'BREAD', 5, 4);
	expect(gestellt).toEqual({ ok: true });
	angebotId = (await tradeService.getOffersInRegion(gruenauId)).find(
		(o) => o.itemId === 'BREAD'
	)!.id;
});

describe('Reisen', () => {
	it('kennt die Wege und wie lange sie dauern', async () => {
		const ziele = await travelService.getDestinations(reisende);
		expect(ziele.map((z) => z.name)).toEqual(['Grünau']);
		expect(ziele[0].ticks).toBeGreaterThanOrEqual(6);
	});

	it('kauft nicht in einer Stadt, in der sie nicht ist', async () => {
		expect(await tradeService.buyFromOffer(reisende, angebotId, 1)).toMatchObject({
			ok: false,
			reason: 'WRONG_REGION'
		});
	});

	it('bricht auf und ist unterwegs nirgends', async () => {
		const reise = await travelService.startTravel(reisende, gruenauId);
		expect(reise.ok).toBe(true);
		const unterwegs = (await Character.findByPk(reisende))!.dataValues;
		expect(characterService.whereabouts(unterwegs)).toMatch(/^unterwegs:/);
		expect(await travelService.startTravel(reisende, dorfId)).toEqual({
			ok: false,
			reason: 'ALREADY_TRAVELING'
		});
		expect(await tradeService.buyFromOffer(reisende, angebotId, 1)).toMatchObject({
			ok: false,
			reason: 'WRONG_REGION'
		});
	});

	it('kommt an — und kauft dann am Markt in Grünau', async () => {
		const ankunft = (await Character.findByPk(reisende))!.dataValues.travelArrivalTick!;
		expect(await travelService.arrive(ankunft - 1)).toBe(0);
		expect(await travelService.arrive(ankunft)).toBe(1);

		const da = (await Character.findByPk(reisende))!.dataValues;
		expect(characterService.whereabouts(da)).toBe(gruenauId);
		// Gewohnt wird weiter im Dorf.
		expect(da.RegionId).toBe(dorfId);
		expect(await tradeService.buyFromOffer(reisende, angebotId, 1)).toMatchObject({ ok: true });
	});

	it('und der Weg nach Hause ist als Heimweg markiert', async () => {
		const ziele = await travelService.getDestinations(reisende);
		expect(ziele).toEqual([expect.objectContaining({ id: dorfId, isHome: true })]);
	});
});
