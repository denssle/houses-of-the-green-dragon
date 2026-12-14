import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { DataTypes, QueryTypes, Sequelize } from 'sequelize';
import { up } from '$lib/db/migrations/0035-plot-tiles';

/**
 * Jedes Grundstück auf seine Kachel (0.13.0) — gegen eine kleine Datenbank: eine Stadt, ein
 * Acker, und ein Grundstück einer Region ohne Kachel, wie es in einer Welt ohne Karte vorkäme.
 */
describe('Migration 0035: Grundstücke auf Kacheln', () => {
	let db: Sequelize;

	async function kachelVon(id: string): Promise<string | null> {
		const [z] = await db.query<{ TileId: string | null }>('SELECT TileId FROM plots WHERE id = ?', {
			replacements: [id],
			type: QueryTypes.SELECT
		});
		return z.TileId;
	}

	beforeAll(async () => {
		db = new Sequelize({ dialect: 'sqlite', storage: ':memory:', logging: false });
		const qi = db.getQueryInterface();
		await qi.createTable('tiles', {
			id: { type: DataTypes.STRING, primaryKey: true },
			RegionId: { type: DataTypes.STRING, allowNull: true }
		});
		await qi.createTable('plots', {
			id: { type: DataTypes.STRING, primaryKey: true },
			RegionId: { type: DataTypes.STRING }
		});
		await qi.bulkInsert('tiles', [
			{ id: 'tile:0,0', RegionId: 'gruenau' },
			{ id: 'tile:1,0', RegionId: 'eichwald' },
			{ id: 'tile:5,5', RegionId: null }
		]);
		await qi.bulkInsert('plots', [
			{ id: 'markt', RegionId: 'gruenau' },
			{ id: 'gasse', RegionId: 'gruenau' },
			{ id: 'wald', RegionId: 'eichwald' },
			{ id: 'nirgends', RegionId: 'ohne-karte' }
		]);
		await up(qi);
	});

	afterAll(async () => {
		await db.close();
	});

	it('legt Bauland auf die Kachel seiner Stadt', async () => {
		expect(await kachelVon('markt')).toBe('tile:0,0');
		expect(await kachelVon('gasse')).toBe('tile:0,0');
	});

	it('legt Umland auf die Kachel seines Ortes', async () => {
		expect(await kachelVon('wald')).toBe('tile:1,0');
	});

	it('lässt das Feld leer, wo es keine Kachel gibt', async () => {
		expect(await kachelVon('nirgends')).toBeNull();
	});

	it('lässt sich ein zweites Mal ausführen', async () => {
		await up(db.getQueryInterface());
		expect(await kachelVon('wald')).toBe('tile:1,0');
	});
});
