import { beforeAll, describe, expect, it } from 'vitest';
import { randomUUID } from 'node:crypto';
import { Op } from 'sequelize';
import { sequelize } from '$lib/db/sequelize';
import '$lib/db/db';
import { Character } from '$lib/db/model/character';
import { Lease } from '$lib/db/model/lease';
import { Plot } from '$lib/db/model/plot';
import { Tile } from '$lib/db/model/tile';
import { World } from '$lib/db/model/world';
import { WORLD_ID } from '$lib/db/attributes/world.attributes';
import { tileId } from '$lib/db/attributes/tile.attributes';
import { findStartRegionId, seedWorld } from '$lib/db/seed';
import { seededRoll } from '$lib/game/testRoll';
import { TILE_CAPACITY } from '$lib/game/carryingCapacity.logic';
import { CAMPAIGN_TICKS } from '$lib/game/election.logic';
import { yearsToTicks } from '$lib/game/time';
import * as auctionService from '$lib/server/service/auctionService';
import * as electionService from '$lib/server/service/electionService';
import * as tileService from '$lib/server/service/tileService';
import * as productionService from '$lib/server/service/productionService';
import * as skillService from '$lib/server/service/skillService';
import { yieldOf } from '$lib/game/production.logic';

/**
 * **Die Tragfähigkeit in der Welt** (0.13.0, Punkt 31): Grünau baut, bis seine Kachel voll ist,
 * dann auf dem Umland — und das Umland gibt weniger her, je mehr darauf steht.
 */

const MITTE: string = tileId(0, 0);
let stadtId: string;
let jetzt: number;
let buergermeisterin: string;

async function bauplaetzeAuf(kachel: string, anzahl: number): Promise<void> {
	for (let i = 0; i < anzahl; i++) {
		await Plot.create({
			id: randomUUID(),
			address: `Probegasse ${kachel} ${i}`,
			type: 'BUILDING_LAND',
			RegionId: stadtId,
			TileId: kachel
		});
	}
}

async function erschliessen(): Promise<string[]> {
	const vorher = new Set(
		(await Plot.findAll({ where: { RegionId: stadtId } })).map((p) => p.dataValues.id)
	);
	const ergebnis = await auctionService.developLand(buergermeisterin, stadtId, 1);
	expect(ergebnis.ok).toBe(true);
	const neu = (await Plot.findAll({ where: { RegionId: stadtId } })).filter(
		(p) => !vorher.has(p.dataValues.id)
	);
	// Die Baustelle als fertig eintragen, sonst wartet die nächste Erschließung auf sie.
	await Plot.update(
		{ developmentShifts: null },
		{ where: { id: { [Op.in]: neu.map((p) => p.dataValues.id) } } }
	);
	return neu.map((p) => p.dataValues.TileId!);
}

beforeAll(async () => {
	await sequelize.sync({ force: true });
	await seedWorld(seededRoll(11));
	jetzt = (await World.findByPk(WORLD_ID))!.dataValues.currentTick;
	stadtId = await findStartRegionId();
	buergermeisterin = randomUUID();
	await Character.create({
		id: buergermeisterin,
		firstName: 'Probandin',
		role: 'PLAYER',
		gender: 'FEMALE',
		birthTick: jetzt - yearsToTicks(40),
		lastTickProcessed: jetzt,
		satiety: 100,
		lastNeedTick: jetzt,
		actionPoints: 48,
		money: 100,
		RegionId: stadtId
	});
	await electionService.advanceElections(stadtId, jetzt);
	await electionService.stand(buergermeisterin, stadtId);
	await electionService.advanceElections(stadtId, jetzt + CAMPAIGN_TICKS);
});

describe('Die Tragfähigkeit', () => {
	it('legt das Bauland der Gründung auf die Stadtkachel', async () => {
		expect(await tileService.buildingLoad(MITTE)).toBe(12);
	});

	it('erschließt auf der Stadtkachel, solange dort Platz ist', async () => {
		expect(await erschliessen()).toEqual([MITTE]);
	});

	it('weicht auf das Umland aus, wenn die Stadt voll ist — nicht auf Korn oder Wolle', async () => {
		await bauplaetzeAuf(MITTE, TILE_CAPACITY - (await tileService.buildingLoad(MITTE)));
		const [kachel] = await erschliessen();
		expect(kachel).not.toBe(MITTE);

		const ort = (await Tile.findByPk(kachel))!.dataValues.RegionId!;
		const flaeche = await Plot.findOne({ where: { RegionId: ort, type: 'RESOURCE' } });
		expect(['GRAIN', 'WOOL']).not.toContain(flaeche!.dataValues.resourceType);
		// Das Bauland bleibt Bauland der Stadt — es liegt nur woanders.
		expect(await Plot.count({ where: { TileId: kachel, RegionId: stadtId } })).toBe(1);
	});

	it('mindert dort den Ertrag, und nur dort', async () => {
		const umlandKachel: string = (await Plot.findOne({
			where: { RegionId: stadtId, TileId: { [Op.ne]: MITTE } }
		}))!.dataValues.TileId!;
		await bauplaetzeAuf(umlandKachel, 49);

		const ort = (await Tile.findByPk(umlandKachel))!.dataValues.RegionId!;
		const dort = await Plot.findOne({ where: { RegionId: ort, type: 'RESOURCE' } });
		expect(await tileService.yieldFactorOf(dort!.dataValues.id)).toBeCloseTo(0.75);

		const anderswo = await Plot.findOne({
			where: { type: 'RESOURCE', TileId: { [Op.notIn]: [umlandKachel] } }
		});
		expect(await tileService.yieldFactorOf(anderswo!.dataValues.id)).toBe(1);
	});

	it('baut dort weiter, statt das nächste Feld anzufangen', async () => {
		const [kachel] = await erschliessen();
		expect(await tileService.buildingLoad(kachel)).toBe(51);
	});

	it('kürzt die Ernte auf einer bebauten Kachel', async () => {
		// Am Wald und fast voll bebaut: Ungeübt bringt eine Ernte nur zwei Stämme, und ein
		// kleiner Abschlag verschwände in der Rundung — dann prüfte der Test nichts. Bei 90
		// Bauplätzen (Faktor 0,19) bleibt einer.
		const flaeche = (await Plot.findOne({ where: { resourceType: 'WOOD' } }))!;
		await bauplaetzeAuf(flaeche.dataValues.TileId!, 90);
		const rezept = productionService.harvestRecipe(flaeche.dataValues.resourceType)!;

		const baeuerin: string = randomUUID();
		await Character.create({
			id: baeuerin,
			firstName: 'Bäuerin',
			role: 'PLAYER',
			gender: 'FEMALE',
			birthTick: jetzt - yearsToTicks(30),
			lastTickProcessed: jetzt,
			satiety: 100,
			lastNeedTick: jetzt,
			actionPoints: 48,
			money: 100,
			RegionId: stadtId
		});
		// Wer die Fläche bisher hielt, gibt sie für die Probe frei.
		await Lease.destroy({ where: { PlotId: flaeche.dataValues.id } });
		expect((await productionService.leasePlot(baeuerin, flaeche.dataValues.id)).ok).toBe(true);

		const voll: number = yieldOf(rezept, await skillService.getLevel(baeuerin, rezept.skill), {
			condition: 100,
			level: 1
		});
		const ernte = await productionService.harvest(baeuerin, flaeche.dataValues.id);
		expect(voll).toBeGreaterThanOrEqual(2);
		expect(ernte.ok && ernte.produced).toBe(Math.max(1, Math.round(voll * 0.19)));
	});
});
