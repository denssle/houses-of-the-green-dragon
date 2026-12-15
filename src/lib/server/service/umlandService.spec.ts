import { beforeEach, describe, expect, it } from 'vitest';
import { randomUUID } from 'node:crypto';
import { sequelize } from '$lib/db/sequelize';
import '$lib/db/db';
import { Character } from '$lib/db/model/character';
import { Lease } from '$lib/db/model/lease';
import { Plot } from '$lib/db/model/plot';
import { Region } from '$lib/db/model/region';
import { Tile } from '$lib/db/model/tile';
import { World } from '$lib/db/model/world';
import { WORLD_ID } from '$lib/db/attributes/world.attributes';
import { tileId } from '$lib/db/attributes/tile.attributes';
import { findStartRegionId, seedWorld } from '$lib/db/seed';
import { DEVELOPMENT_SHIFTS_PER_PLOT } from '$lib/game/auction.logic';
import { CAMPAIGN_TICKS } from '$lib/game/election.logic';
import { seededRoll } from '$lib/game/testRoll';
import { yearsToTicks } from '$lib/game/time';
import * as auctionService from '$lib/server/service/auctionService';
import * as electionService from '$lib/server/service/electionService';
import * as mayorService from '$lib/server/service/mayorService';
import * as productionService from '$lib/server/service/productionService';
import * as regionService from '$lib/server/service/regionService';
import * as umlandService from '$lib/server/service/umlandService';

/**
 * **Neues Umland in der Welt** (0.14.0, Punkt 31). Grünau hat auf die Kräuterwiese (0,1)
 * hinausgebaut; daneben liegen Wasser und eine freie Wiese bei 0,2.
 */

const WIESE: string = tileId(0, 2);
let stadtId: string;
let jetzt: number;
let amtsperson: string;

async function person(role: 'PLAYER' | 'NPC' = 'PLAYER'): Promise<string> {
	const id: string = randomUUID();
	await Character.create({
		id,
		firstName: 'Probandin',
		role,
		gender: 'FEMALE',
		birthTick: jetzt - yearsToTicks(40),
		lastTickProcessed: jetzt,
		satiety: 100,
		lastNeedTick: jetzt,
		actionPoints: 48,
		money: 100,
		RegionId: stadtId
	});
	return id;
}

async function hinausbauen(): Promise<void> {
	await Plot.create({
		id: randomUUID(),
		address: 'Vor dem Tor 1',
		type: 'BUILDING_LAND',
		RegionId: stadtId,
		TileId: tileId(0, 1)
	});
}

async function allesVerpachten(resourceType: 'GRAIN' | 'WOOL' | 'HERBS'): Promise<void> {
	const paechter = await person();
	for (const flaeche of await Plot.findAll({ where: { resourceType } })) {
		await Lease.create({
			PlotId: flaeche.dataValues.id,
			CharacterId: paechter,
			sinceTick: jetzt
		});
	}
}

async function insAmt(id: string): Promise<void> {
	await electionService.advanceElections(stadtId, jetzt);
	await electionService.stand(id, stadtId);
	await electionService.advanceElections(stadtId, jetzt + CAMPAIGN_TICKS);
	expect((await electionService.getHolder(stadtId))?.characterId).toBe(id);
}

beforeEach(async () => {
	await sequelize.sync({ force: true });
	await seedWorld(seededRoll(11));
	jetzt = (await World.findByPk(WORLD_ID))!.dataValues.currentTick;
	stadtId = await findStartRegionId();
	amtsperson = await person();
});

describe('Neues Umland', () => {
	it('hat nichts anzubieten, solange die Stadt in ihrem Kern steckt', async () => {
		// Der Ring um die Stadtkachel ist vergeben.
		expect(await umlandService.freeSites(stadtId)).toEqual([]);
		expect(await umlandService.missingResource(stadtId)).toBeNull();
		await insAmt(amtsperson);
		expect(await umlandService.developUmland(amtsperson, stadtId, 'GRAIN')).toEqual({
			ok: false,
			reason: 'NOTHING_TO_DO'
		});
	});

	it('bekommt mit der zweiten Kachel deren freie Nachbarn in Reichweite', async () => {
		await hinausbauen();
		expect((await umlandService.freeSites(stadtId)).map((s) => s.tileId)).toContain(WIESE);
		expect(await umlandService.options(stadtId)).toEqual(['GRAIN', 'WOOL', 'HERBS']);
	});

	it('ist Sache des Amtes', async () => {
		await hinausbauen();
		const ergebnis = await umlandService.developUmland(amtsperson, stadtId, 'GRAIN');
		expect(ergebnis).toEqual({ ok: false, reason: 'NOT_IN_OFFICE' });
	});

	it('wird beschlossen, von Tagelöhnern erschlossen und dann gepachtet', async () => {
		await hinausbauen();
		await insAmt(amtsperson);
		await Region.update({ treasury: 1000 }, { where: { id: stadtId } });

		const ergebnis = await umlandService.developUmland(amtsperson, stadtId, 'HERBS');
		expect(ergebnis).toMatchObject({ ok: true, plots: 1 });

		// Der Ort hängt an der Stadt und liegt auf der Karte.
		const ortId: string = (await Tile.findByPk(WIESE))!.dataValues.RegionId!;
		expect(await regionService.umlandOf(stadtId)).toContain(ortId);
		expect(await regionService.cityOf(ortId)).toBe(stadtId);

		// Solange daran gearbeitet wird: eine Baustelle der Stadt, nichts zu pachten, und
		// auch Bauland wird nicht daneben ausgewiesen.
		const [baustelle] = await auctionService.getDevelopments(stadtId);
		expect(baustelle).toMatchObject({ umland: true, shifts: 0 });
		const arbeiterin = await person();
		expect(await productionService.leasePlot(arbeiterin, baustelle.id)).toEqual({
			ok: false,
			reason: 'UNDER_CONSTRUCTION'
		});
		const angeboten = async () =>
			(await productionService.getAreas(arbeiterin, stadtId)).map((a) => a.plotId);
		expect(await angeboten()).not.toContain(baustelle.id);
		expect((await auctionService.developLand(amtsperson, stadtId, 1)).ok).toBe(false);

		// Die letzte Schicht — bezahlt aus der Stadtkasse, nicht aus der des Ackers.
		await Plot.update(
			{ developmentShifts: DEVELOPMENT_SHIFTS_PER_PLOT - 1 },
			{ where: { id: baustelle.id } }
		);
		const schicht = await auctionService.surveyForHire(arbeiterin, baustelle.id);
		expect(schicht).toMatchObject({ ok: true, finished: true });
		expect((await Region.findByPk(stadtId))!.dataValues.treasury).toBe(
			1000 - (schicht.ok ? schicht.earned : 0)
		);

		// Verpachtet, nicht versteigert.
		expect(await auctionService.getOpenAuctions(stadtId)).toHaveLength(0);
		expect(await angeboten()).toContain(baustelle.id);
		expect((await productionService.leasePlot(arbeiterin, baustelle.id)).ok).toBe(true);
	});

	it('fehlt erst, wenn keine Fläche mehr frei ist', async () => {
		await hinausbauen();
		expect(await umlandService.missingResource(stadtId)).toBeNull();
		await allesVerpachten('WOOL');
		expect(await umlandService.missingResource(stadtId)).toBe('WOOL');
		await allesVerpachten('GRAIN');
		expect(await umlandService.missingResource(stadtId)).toBe('GRAIN');
	});

	it('zählt einen überbauten Acker nicht als freie Fläche', async () => {
		await hinausbauen();
		const acker = (await Plot.findOne({ where: { resourceType: 'GRAIN' } }))!;
		for (let i = 0; i < 80; i++) {
			await Plot.create({
				id: randomUUID(),
				address: `Ackergasse ${i}`,
				type: 'BUILDING_LAND',
				RegionId: stadtId,
				TileId: acker.dataValues.TileId
			});
		}
		expect(await umlandService.missingResource(stadtId)).toBe('GRAIN');
	});

	it('legt ein NPC im Amt von sich aus an, was fehlt — und nur einmal', async () => {
		await hinausbauen();
		await allesVerpachten('GRAIN');
		const npc = await person('NPC');
		await insAmt(npc);

		// Er hat vorher anderes zu tun (Stellen, Schule); nach einigen Ticks ist er so weit.
		const getan: string[] = [];
		for (let i = 1; i <= 12; i++) {
			const bericht = await mayorService.governAsNpcMayor(stadtId, jetzt + CAMPAIGN_TICKS + i);
			getan.push(bericht?.action ?? 'NOTHING');
			// Nicht am Verfall hängen bleiben: Den gibt es, und er geht vor.
			await sequelize.query('UPDATE buildings SET condition = 100');
		}
		expect(getan.filter((h) => h === 'DEVELOP_UMLAND')).toHaveLength(1);
		const ort = (await Tile.findByPk(WIESE))!.dataValues.RegionId!;
		expect(await Plot.count({ where: { RegionId: ort, resourceType: 'GRAIN' } })).toBe(3);
	});
});
