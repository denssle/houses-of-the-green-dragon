import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { DataTypes, QueryTypes, Sequelize } from 'sequelize';
import { up } from '$lib/db/migrations/0033-whereabouts';

/**
 * Wohnsitz und Aufenthalt, Geburts- und Sterbeort (0.11.11) — gegen eine eigene kleine
 * Datenbank mit vier Menschen, wie die laufende Welt sie kennt.
 */
describe('Migration 0033: Aufenthalt, Geburts- und Sterbeort', () => {
	let db: Sequelize;

	async function zeile(id: string) {
		const [z] = await db.query<{
			LocationRegionId: string | null;
			BirthRegionId: string | null;
			DeathRegionId: string | null;
			TravelDestinationId: string | null;
		}>('SELECT * FROM characters WHERE id = ?', { replacements: [id], type: QueryTypes.SELECT });
		return z;
	}

	beforeAll(async () => {
		db = new Sequelize({ dialect: 'sqlite', storage: ':memory:', logging: false });
		const qi = db.getQueryInterface();
		await qi.createTable('characters', {
			id: { type: DataTypes.STRING, primaryKey: true },
			RegionId: { type: DataTypes.STRING },
			arrivedTick: { type: DataTypes.INTEGER, allowNull: true },
			deathTick: { type: DataTypes.INTEGER, allowNull: true }
		});
		await qi.bulkInsert('characters', [
			{ id: 'hiesig', RegionId: 'gruenau', arrivedTick: null, deathTick: null },
			{ id: 'zugezogen', RegionId: 'gruenau', arrivedTick: 7000, deathTick: null },
			{ id: 'tot', RegionId: 'gruenau', arrivedTick: null, deathTick: 6866 },
			{ id: 'tot-zugezogen', RegionId: 'gruenau', arrivedTick: 6000, deathTick: 7000 }
		]);
		await up(qi);
	});

	afterAll(async () => {
		await db.close();
	});

	it('setzt jeden dorthin, wo er wohnt — gereist ist noch niemand', async () => {
		for (const id of ['hiesig', 'zugezogen', 'tot', 'tot-zugezogen']) {
			expect((await zeile(id)).LocationRegionId).toBe('gruenau');
			expect((await zeile(id)).TravelDestinationId).toBeNull();
		}
	});

	it('kennt den Geburtsort nur bei denen, die hier geboren sind', async () => {
		expect((await zeile('hiesig')).BirthRegionId).toBe('gruenau');
		expect((await zeile('tot')).BirthRegionId).toBe('gruenau');
		expect((await zeile('zugezogen')).BirthRegionId).toBeNull();
		expect((await zeile('tot-zugezogen')).BirthRegionId).toBeNull();
	});

	it('kennt den Sterbeort bei allen Toten', async () => {
		expect((await zeile('tot')).DeathRegionId).toBe('gruenau');
		expect((await zeile('tot-zugezogen')).DeathRegionId).toBe('gruenau');
		expect((await zeile('hiesig')).DeathRegionId).toBeNull();
	});

	it('lässt sich ein zweites Mal ausführen', async () => {
		await up(db.getQueryInterface());
		expect((await zeile('hiesig')).LocationRegionId).toBe('gruenau');
	});
});
