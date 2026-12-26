import { randomUUID } from 'node:crypto';
import { beforeAll, describe, expect, it } from 'vitest';
import { sequelize } from '$lib/db/sequelize';
import '$lib/db/db';
import { Building } from '$lib/db/model/building';
import { Character } from '$lib/db/model/character';
import { Employment } from '$lib/db/model/employment';
import { Event } from '$lib/db/model/event';
import { Inventory } from '$lib/db/model/inventory';
import { Plot } from '$lib/db/model/plot';
import { Region } from '$lib/db/model/region';
import { Tile } from '$lib/db/model/tile';
import { World } from '$lib/db/model/world';
import { WORLD_ID } from '$lib/db/attributes/world.attributes';
import { tileId } from '$lib/db/attributes/tile.attributes';
import { findCityIds, findStartRegionId, seedWorld } from '$lib/db/seed';
import { seededRoll } from '$lib/game/testRoll';
import { ageInYears, TICKS_PER_YEAR } from '$lib/game/time';
import { Op } from 'sequelize';
import { FOUNDING_BREAD, FOUNDING_MONEY, FOUNDING_PLANKS } from '$lib/game/village.logic';
import { tickWorld } from '$lib/server/worldTick';
import * as electionService from '$lib/server/service/electionService';
import * as regionService from '$lib/server/service/regionService';
import * as villageService from '$lib/server/service/villageService';

/**
 * **Ein Dorf gründen** (0.16.0, Punkt 119) — von der Karte bis zum ersten Takt.
 */

let gruenauId: string;
let jetzt: number;

async function person(
	werte: Partial<{ role: 'PLAYER' | 'NPC'; age: number; money: number; spouseId: string }> = {}
): Promise<string> {
	const id = randomUUID();
	await Character.create({
		id,
		firstName: 'Testperson',
		role: werte.role ?? 'PLAYER',
		gender: 'FEMALE',
		birthTick: jetzt - (werte.age ?? 30) * TICKS_PER_YEAR,
		lastTickProcessed: jetzt,
		lastNeedTick: jetzt,
		RegionId: gruenauId,
		money: werte.money ?? 0,
		spouseId: werte.spouseId ?? null
	});
	return id;
}

async function ausgeruestet(): Promise<string> {
	const id = await person({ money: FOUNDING_MONEY + 50 });
	await Inventory.create({ CharacterId: id, itemId: 'BREAD', quantity: FOUNDING_BREAD });
	await Inventory.create({ CharacterId: id, itemId: 'PLANK', quantity: FOUNDING_PLANKS });
	return id;
}

beforeAll(async () => {
	await sequelize.sync({ force: true });
	await seedWorld(seededRoll(11));
	jetzt = (await World.findByPk(WORLD_ID))!.dataValues.currentTick;
	gruenauId = await findStartRegionId();
});

describe('Wo man gründen kann', () => {
	it('weit genug von Grünau und auf freiem Land', async () => {
		const plaetze = await villageService.getFoundingSites();
		expect(plaetze.length).toBeGreaterThan(0);
		expect(plaetze).not.toContainEqual({ q: 0, r: 0 });
		expect(plaetze).not.toContainEqual({ q: 2, r: 0 });
	});
});

describe('Die Gründung', () => {
	let gruenderin: string;
	let gatte: string;
	let kind: string;
	let erwachsenesKind: string;
	let dorfId: string;

	beforeAll(async () => {
		gruenderin = await ausgeruestet();
		gatte = await person({ spouseId: gruenderin, role: 'NPC' });
		await Character.update({ spouseId: gatte }, { where: { id: gruenderin } });
		kind = await person({ age: 8, role: 'NPC' });
		erwachsenesKind = await person({ age: 20, role: 'NPC' });
		await Character.update({ motherId: gruenderin }, { where: { id: [kind, erwachsenesKind] } });

		// Er hat eine Stelle in Grünau — die endet mit dem Umzug.
		const schmiede = await Building.findOne({ where: { name: 'Städtische Schmiede' } });
		await Employment.create({
			EmployeeCharacterId: gatte,
			BuildingId: schmiede!.dataValues.id,
			wagePerActionPoint: 3,
			sinceTick: jetzt
		});

		const platz = (await villageService.getFoundingSites())[0];
		const ergebnis = await villageService.foundVillage(gruenderin, 'Talgrund', platz);
		expect(ergebnis.ok).toBe(true);
		dorfId = ergebnis.ok ? ergebnis.regionId : '';
	});

	it('legt ein Dorf mit Rathaus, Markt und Umland an', async () => {
		const dorf = await Region.findByPk(dorfId);
		expect(dorf!.dataValues).toMatchObject({
			name: 'Talgrund',
			type: 'CITY',
			treasury: FOUNDING_MONEY,
			FounderCharacterId: gruenderin
		});
		const haeuser = await Building.findAll({
			include: [{ model: Plot, as: 'plot', where: { RegionId: dorfId }, required: true }]
		});
		expect(haeuser.map((h) => h.dataValues.name).sort()).toEqual(['Marktplatz', 'Rathaus']);
		expect(await regionService.umlandOf(dorfId)).toHaveLength(2);
		expect(await findCityIds()).toEqual([gruenauId, dorfId]);
	});

	it('nimmt das Geld in die Dorfkasse und gibt der Gründerin einen Platz', async () => {
		expect((await Character.findByPk(gruenderin))!.dataValues.money).toBe(50);
		const eigen = await Plot.findAll({ where: { RegionId: dorfId, OwnerCharacterId: gruenderin } });
		expect(eigen.map((p) => p.dataValues.address)).toEqual(['Dorfplatz 3']);
	});

	it('nimmt Ehepartner und kleine Kinder mit, das erwachsene Kind bleibt', async () => {
		for (const id of [gruenderin, gatte, kind]) {
			const wer = (await Character.findByPk(id))!.dataValues;
			expect(wer.RegionId).toBe(dorfId);
			expect(wer.LocationRegionId).toBe(dorfId);
		}
		expect((await Character.findByPk(erwachsenesKind))!.dataValues.RegionId).toBe(gruenauId);
		expect(await Employment.count({ where: { EmployeeCharacterId: gatte } })).toBe(0);
	});

	it('nimmt mutige Freiwillige ohne Besitz mit, aber keinen Vorsichtigen (0.17.0)', async () => {
		const imDorf = await Character.findAll({
			where: { RegionId: dorfId, id: { [Op.notIn]: [gruenderin, gatte, kind] } }
		});
		expect(imDorf.length).toBeGreaterThan(0);
		expect(imDorf.length).toBeLessThanOrEqual(8);
		for (const p of imDorf) {
			expect(p.dataValues.role).toBe('NPC');
			if (ageInYears(p.dataValues.birthTick, jetzt) >= 16) {
				expect(p.dataValues.courage).toBeGreaterThan(0);
			}
		}
		expect(await Event.count({ where: { kind: 'ARRIVED', RegionId: dorfId } })).toBeGreaterThan(0);
	});

	it('hat Platz für sie: zwei Gassen, acht Grundstücke', async () => {
		expect(await Plot.count({ where: { RegionId: dorfId, type: 'BUILDING_LAND' } })).toBe(8);
	});

	it('macht die Gründerin zur Schulzin', async () => {
		expect((await electionService.getHolder(dorfId))?.characterId).toBe(gruenderin);
	});

	it('steht in beiden Chroniken', async () => {
		for (const ort of [dorfId, gruenauId]) {
			expect(await Event.count({ where: { kind: 'VILLAGE_FOUNDED', RegionId: ort } })).toBe(1);
		}
	});

	it('belegt die Kacheln auf der Karte', async () => {
		expect(await Tile.count({ where: { RegionId: dorfId } })).toBe(1);
	});

	it('nur einmal im Leben', async () => {
		await Character.update({ money: 1000 }, { where: { id: gruenderin } });
		const platz = (await villageService.getFoundingSites())[0];
		const nochmal = await villageService.foundVillage(gruenderin, 'Zweitdorf', platz);
		expect(nochmal).toEqual({ ok: false, reason: 'ALREADY_FOUNDED' });
	});

	it('und der Takt läuft für beide Orte', { timeout: 60_000 }, async () => {
		for (let i = 1; i <= 5; i++) await tickWorld(jetzt + i);
		expect((await Region.findByPk(dorfId))!.dataValues.treasury).not.toBeNull();
	});
});

describe('Wer nicht gründen kann', () => {
	it('ohne Bretter', async () => {
		const id = await person({ money: 1000 });
		await Inventory.create({ CharacterId: id, itemId: 'BREAD', quantity: FOUNDING_BREAD });
		const platz = (await villageService.getFoundingSites())[0];
		expect(await villageService.foundVillage(id, 'Brettlos', platz)).toEqual({
			ok: false,
			reason: 'NOT_ENOUGH_PLANKS'
		});
	});

	it('nicht an einem besetzten Platz und nicht mit vergebenem Namen', async () => {
		const id = await ausgeruestet();
		expect(await villageService.foundVillage(id, 'Neudorf', { q: 0, r: 0 })).toEqual({
			ok: false,
			reason: 'TAKEN'
		});
		const platz = (await villageService.getFoundingSites())[0];
		expect(await villageService.foundVillage(id, 'Grünau', platz)).toEqual({
			ok: false,
			reason: 'NAME_TAKEN'
		});
		// Nichts angelegt, nichts abgebucht.
		expect((await Character.findByPk(id))!.dataValues.money).toBe(FOUNDING_MONEY + 50);
		expect(await Tile.count({ where: { id: tileId(0, 0) } })).toBe(1);
	});

	it('ein NPC vorerst nicht', async () => {
		const id = await person({ role: 'NPC', money: 1000 });
		await Inventory.create({ CharacterId: id, itemId: 'BREAD', quantity: FOUNDING_BREAD });
		await Inventory.create({ CharacterId: id, itemId: 'PLANK', quantity: FOUNDING_PLANKS });
		const platz = (await villageService.getFoundingSites())[0];
		expect(await villageService.foundVillage(id, 'Npcdorf', platz)).toEqual({
			ok: false,
			reason: 'NOT_A_PLAYER'
		});
	});
});
