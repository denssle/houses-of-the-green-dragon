import { randomUUID } from 'node:crypto';
import { beforeAll, describe, expect, it } from 'vitest';
import { sequelize } from '$lib/db/sequelize';
import '$lib/db/db';
import { Building } from '$lib/db/model/building';
import { Character } from '$lib/db/model/character';
import { Plot } from '$lib/db/model/plot';
import { Region } from '$lib/db/model/region';
import { Tile } from '$lib/db/model/tile';
import { hexDistance } from '$lib/game/hex.logic';
import { TERRAIN_OF_REGION } from '$lib/game/landscape.logic';
import { World } from '$lib/db/model/world';
import { WORLD_ID } from '$lib/db/attributes/world.attributes';
import { findCityIds, findStartRegionId, GRUENAU, seedCity, seedWorld } from '$lib/db/seed';
import { TALHEIM } from '$lib/db/testCities';
import { seededRoll } from '$lib/game/testRoll';
import { tickWorld } from '$lib/server/worldTick';
import * as productionService from '$lib/server/service/productionService';
import * as regionService from '$lib/server/service/regionService';
import * as familyService from '$lib/server/service/familyService';
import * as lifecycleService from '$lib/server/service/lifecycleService';
import { PREGNANCY_TICKS } from '$lib/game/family.logic';
import { TICKS_PER_YEAR } from '$lib/game/time';

/**
 * **Zwei Städte, die es nur hier gibt** (0.11.10, Punkt 119).
 *
 * Die laufende Welt hat eine Stadt, und darin fällt eine stadtblinde Abfrage nie auf: Sie
 * liefert zufällig das Richtige. Belegt, dass Grünau als Blaupause taugt, ist es erst, wenn
 * eine zweite Stadt danebensteht und keine der anderen etwas wegnimmt.
 *
 * **Dieselben Gassennamen mit Absicht.** „Am Markt 1" gibt es in beiden Städten; der
 * Weltaufbau suchte die Grundstücke der Stadtgebäude bis 0.11.10 nur nach der Adresse und
 * hätte das Rathaus der zweiten Stadt in die erste gestellt.
 */

let gruenauId: string;
let talheimId: string;

beforeAll(async () => {
	await sequelize.sync({ force: true });
	await seedWorld(seededRoll(7));
	const jetzt: number = (await World.findByPk(WORLD_ID))!.dataValues.currentTick;
	gruenauId = await findStartRegionId();
	talheimId = await seedCity(TALHEIM, jetzt, seededRoll(8));
});

describe('Die Blaupause', () => {
	it('legt eine zweite Stadt mit eigenen Stadtgebäuden an', async () => {
		for (const stadtId of [gruenauId, talheimId]) {
			const haeuser = await Building.findAll({
				where: { ownerType: 'CITY' },
				include: [{ model: Plot, as: 'plot', where: { RegionId: stadtId }, required: true }]
			});
			expect(haeuser.map((haus) => haus.dataValues.name).sort()).toEqual(
				GRUENAU.stadtgebaeude.map((bau) => bau.name).sort()
			);
		}
	});

	it('und mit eigenen Gründern', async () => {
		expect(await Character.count({ where: { RegionId: talheimId } })).toBe(
			TALHEIM.bevoelkerung.length
		);
	});

	it('kennt die älteste Stadt als Startstadt und alle Städte in fester Folge', async () => {
		expect(await findStartRegionId()).toBe(gruenauId);
		expect(await findCityIds()).toEqual([gruenauId, talheimId]);
	});
});

describe('Das Umland', () => {
	// `cityOf` trägt nur, solange jedes Umland genau eine Stadt hat — hier steht diese
	// Bedingung als Test, statt stillschweigend vorausgesetzt zu werden.
	it('gehört genau einer Stadt, und beide Richtungen stimmen überein', async () => {
		const umlandG: string[] = await regionService.umlandOf(gruenauId);
		const umlandT: string[] = await regionService.umlandOf(talheimId);
		expect(umlandG).toHaveLength(GRUENAU.umland.length);
		expect(umlandT).toHaveLength(TALHEIM.umland.length);
		expect(umlandG.filter((ort) => umlandT.includes(ort))).toEqual([]);
		for (const ort of umlandG) expect(await regionService.cityOf(ort)).toBe(gruenauId);
		for (const ort of umlandT) expect(await regionService.cityOf(ort)).toBe(talheimId);
	});

	it('wird nur der eigenen Stadt zum Pachten angeboten', async () => {
		const gruenauer = await Character.findOne({ where: { RegionId: gruenauId } });
		const flaechen = await productionService.getAreas(gruenauer!.dataValues.id, gruenauId);
		const umland: string[] = await regionService.umlandOf(gruenauId);
		const orte = await Plot.findAll({
			where: { id: flaechen.map((flaeche) => flaeche.plotId) },
			attributes: ['RegionId']
		});
		expect(orte.length).toBeGreaterThan(0);
		expect(orte.every((ort) => umland.includes(ort.dataValues.RegionId))).toBe(true);
	});

	it('lässt sich in der fremden Stadt nicht pachten', async () => {
		const gruenauer = await Character.findOne({ where: { RegionId: gruenauId } });
		await gruenauer!.update({ money: 500 });
		const fremd = await Plot.findOne({
			where: { type: 'RESOURCE', RegionId: (await regionService.umlandOf(talheimId))[0] }
		});
		expect(
			await productionService.leasePlot(gruenauer!.dataValues.id, fremd!.dataValues.id)
		).toEqual({ ok: false, reason: 'WRONG_REGION' });
	});
});

describe('Der Takt', () => {
	it('bedient jede Stadt, die älteste zuerst', async () => {
		const jetzt: number = (await World.findByPk(WORLD_ID))!.dataValues.currentTick;
		const stunde = await tickWorld(jetzt + 1, { roll: seededRoll(9) });
		expect(stunde.cities.map((stadt) => stadt.regionId)).toEqual([gruenauId, talheimId]);
	});
});

describe('Wohnsitz, Aufenthalt, Geburts- und Sterbeort (0.11.11)', () => {
	async function frau(stadtId: string, extras: Record<string, unknown> = {}): Promise<string> {
		const jetzt: number = (await World.findByPk(WORLD_ID))!.dataValues.currentTick;
		const id: string = randomUUID();
		await Character.create({
			id,
			firstName: 'Probandin',
			role: 'NPC',
			gender: 'FEMALE',
			birthTick: jetzt - 25 * TICKS_PER_YEAR,
			lastTickProcessed: jetzt,
			satiety: 100,
			lastNeedTick: jetzt,
			RegionId: stadtId,
			...extras
		});
		return id;
	}

	it('wer angelegt wird, ist dort, wo er wohnt', async () => {
		const id: string = await frau(talheimId);
		expect((await Character.findByPk(id))!.dataValues.LocationRegionId).toBe(talheimId);
	});

	it('die Gründer sind in ihrer Stadt geboren', async () => {
		const gruender = await Character.findAll({ where: { RegionId: talheimId, role: 'NPC' } });
		expect(gruender.some((p) => p.dataValues.BirthRegionId === talheimId)).toBe(true);
		expect(gruender.every((p) => p.dataValues.BirthRegionId !== gruenauId)).toBe(true);
	});

	it('geboren wird, wo die Mutter gerade ist — nicht, wo sie wohnt', async () => {
		const jetzt: number = (await World.findByPk(WORLD_ID))!.dataValues.currentTick;
		const mutterId: string = await frau(gruenauId, {
			LocationRegionId: talheimId,
			pregnantSinceTick: jetzt - PREGNANCY_TICKS
		});
		await familyService.advanceFamilies(jetzt, seededRoll(3));
		const kind = await Character.findOne({ where: { motherId: mutterId } });
		expect(kind!.dataValues.RegionId).toBe(gruenauId);
		expect(kind!.dataValues.BirthRegionId).toBe(talheimId);
	});

	it('gestorben wird, wo man gerade ist', async () => {
		const jetzt: number = (await World.findByPk(WORLD_ID))!.dataValues.currentTick;
		const id: string = await frau(gruenauId, { LocationRegionId: talheimId });
		await lifecycleService.die(id, jetzt);
		const tot = (await Character.findByPk(id))!.dataValues;
		expect(tot.deathTick).toBe(jetzt);
		expect(tot.DeathRegionId).toBe(talheimId);
	});
});

describe('Die Karte (0.12.0)', () => {
	it('setzt jede Stadt auf ihre Lage und ihr Umland in den Ring darum', async () => {
		for (const [stadtId, plan] of [
			[gruenauId, GRUENAU],
			[talheimId, TALHEIM]
		] as const) {
			const stadtKachel = await Tile.findOne({ where: { RegionId: stadtId } });
			expect(stadtKachel!.dataValues.q).toBe(plan.lage.q);
			expect(stadtKachel!.dataValues.r).toBe(plan.lage.r);
			for (const ortId of await regionService.umlandOf(stadtId)) {
				const kachel = (await Tile.findOne({ where: { RegionId: ortId } }))!.dataValues;
				expect(hexDistance(kachel, plan.lage)).toBe(1);
			}
		}
	});

	it('gibt dem Umland die Art seines Ortes', async () => {
		const ortId: string = (await regionService.umlandOf(gruenauId))[0];
		const ort = await Region.findByPk(ortId);
		const kachel = await Tile.findOne({ where: { RegionId: ortId } });
		expect(kachel!.dataValues.terrain).toBe(TERRAIN_OF_REGION[ort!.dataValues.type]);
	});

	it('weigert sich, eine Stadt auf eine besetzte Kachel zu setzen', async () => {
		const jetzt: number = (await World.findByPk(WORLD_ID))!.dataValues.currentTick;
		const zuNah = { ...TALHEIM, name: 'Zunah', lage: { q: 1, r: 1 } };
		await expect(seedCity(zuNah, jetzt, seededRoll(9))).rejects.toThrow(/besetzt/);
		// Und legt dabei nichts an: keine halbe Stadt.
		expect(await Region.count({ where: { name: 'Zunah' } })).toBe(0);
	});
});
