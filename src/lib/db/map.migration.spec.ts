import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { DataTypes, QueryTypes, Sequelize } from 'sequelize';
import { up } from '$lib/db/migrations/0034-map';
import { hexDistance } from '$lib/game/hex.logic';
import { MAP_RADIUS } from '$lib/game/landscape.logic';

/**
 * Die Karte für die laufende Welt (0.12.0) — gegen eine kleine Datenbank mit Grünau und
 * seinem Umland, wie es heute dasteht: angelegt in anderer Reihenfolge als im Bauplan, weil
 * Erzgrube, Schafweide und Kräuterwiese erst mit späteren Migrationen kamen.
 */
describe('Migration 0034: die Karte', () => {
	let db: Sequelize;
	type Kachel = { q: number; r: number; terrain: string; RegionId: string | null };

	async function kacheln(): Promise<Kachel[]> {
		return db.query<Kachel>('SELECT q, r, terrain, RegionId FROM tiles', {
			type: QueryTypes.SELECT
		});
	}

	beforeAll(async () => {
		db = new Sequelize({ dialect: 'sqlite', storage: ':memory:', logging: false });
		const qi = db.getQueryInterface();
		await qi.createTable('regions', {
			id: { type: DataTypes.STRING, primaryKey: true },
			name: { type: DataTypes.STRING },
			type: { type: DataTypes.STRING },
			createdAt: { type: DataTypes.DATE },
			updatedAt: { type: DataTypes.DATE }
		});
		await qi.createTable('regionLinks', {
			fromRegionId: { type: DataTypes.STRING },
			toRegionId: { type: DataTypes.STRING },
			distanceInTicks: { type: DataTypes.INTEGER }
		});
		const zeit = (n: number) => new Date(2026, 0, 1, 0, n);
		const orte = [
			['gruenau', 'Grünau', 'CITY'],
			['kraeuter', 'Kräuterwiese', 'FIELD'],
			['eiche', 'Eichwald', 'FOREST'],
			['stein', 'Steinbruch am Hang', 'QUARRY'],
			['erz', 'Erzgrube', 'MINE'],
			['muehle', 'Mühlenfeld', 'FIELD'],
			['schaf', 'Schafweide', 'FIELD']
		];
		await qi.bulkInsert(
			'regions',
			orte.map(([id, name, type], i) => ({
				id,
				name,
				type,
				createdAt: zeit(i),
				updatedAt: zeit(i)
			}))
		);
		await qi.bulkInsert(
			'regionLinks',
			orte.slice(1).flatMap(([id]) => [
				{ fromRegionId: 'gruenau', toRegionId: id, distanceInTicks: 2 },
				{ fromRegionId: id, toRegionId: 'gruenau', distanceInTicks: 2 }
			])
		);
		await up(qi);
	});

	afterAll(async () => {
		await db.close();
	});

	it('legt die ganze Karte an', async () => {
		expect(await kacheln()).toHaveLength(1 + 3 * MAP_RADIUS * (MAP_RADIUS + 1));
	});

	it('setzt Grünau in die Mitte, auf Grasland', async () => {
		const mitte = (await kacheln()).find((k) => k.q === 0 && k.r === 0)!;
		expect(mitte.RegionId).toBe('gruenau');
		expect(mitte.terrain).toBe('GRASSLAND');
	});

	it('legt das Umland in der Folge des Bauplans in den Ring, ab Osten', async () => {
		const alle = await kacheln();
		const bei = (q: number, r: number) => alle.find((k) => k.q === q && k.r === r)!;
		expect(bei(1, 0).RegionId).toBe('eiche');
		expect(bei(1, 0).terrain).toBe('FOREST');
		expect(bei(1, -1).RegionId).toBe('stein');
		expect(bei(1, -1).terrain).toBe('MOUNTAIN');
		expect(bei(0, -1).RegionId).toBe('muehle');
		expect(bei(-1, 0).RegionId).toBe('erz');
		expect(bei(-1, 1).RegionId).toBe('schaf');
		expect(bei(0, 1).RegionId).toBe('kraeuter');
	});

	it('lässt alles andere unbesiedelt', async () => {
		const besiedelt = (await kacheln()).filter((k) => k.RegionId !== null);
		expect(besiedelt).toHaveLength(7);
		for (const k of besiedelt) expect(hexDistance(k, { q: 0, r: 0 })).toBeLessThanOrEqual(1);
	});

	it('legt beim zweiten Lauf nichts doppelt an', async () => {
		await up(db.getQueryInterface());
		expect(await kacheln()).toHaveLength(1 + 3 * MAP_RADIUS * (MAP_RADIUS + 1));
	});
});
