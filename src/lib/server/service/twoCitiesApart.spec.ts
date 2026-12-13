import { beforeAll, describe, expect, it } from 'vitest';
import { sequelize } from '$lib/db/sequelize';
import '$lib/db/db';
import { Building } from '$lib/db/model/building';
import { Character } from '$lib/db/model/character';
import { Employment } from '$lib/db/model/employment';
import { Lease } from '$lib/db/model/lease';
import { Plot } from '$lib/db/model/plot';
import { World } from '$lib/db/model/world';
import { WORLD_ID } from '$lib/db/attributes/world.attributes';
import { findCityIds, seedCity, seedWorld } from '$lib/db/seed';
import { TALHEIM } from '$lib/db/testCities';
import { seededRoll } from '$lib/game/testRoll';
import { tickWorld } from '$lib/server/worldTick';
import * as regionService from '$lib/server/service/regionService';

/**
 * **Zwei Städte nebeneinander, über Jahre** (0.11.10, Punkt 119).
 *
 * Der kurze Test (`twoCities.spec.ts`) prüft die Bauteile. Dieser lässt beide Städte laufen
 * und fragt danach, ob sich ihre Welten berührt haben: Wer in Grünau lebt, arbeitet, pachtet,
 * besitzt und heiratet in Grünau. Gezählt wird, was die Bewohner hinterlassen — nicht, was
 * sie versucht haben.
 *
 * Drei Spieljahre: genug, dass gepachtet, gebaut, angestellt und geheiratet wird.
 */
const TICKS = 150;

/** Die Stadt, zu der ein Grundstück gehört — ein Acker zählt zu seiner Stadt. */
async function stadtVonGrund(plotId: string): Promise<string> {
	const grund = await Plot.findByPk(plotId);
	return regionService.cityOf(grund!.dataValues.RegionId);
}

describe('Zwei Städte nebeneinander', () => {
	let staedte: string[];

	beforeAll(
		async () => {
			await sequelize.sync({ force: true });
			await seedWorld(seededRoll(11));
			const start: number = (await World.findByPk(WORLD_ID))!.dataValues.currentTick;
			await seedCity(TALHEIM, start, seededRoll(12));
			staedte = await findCityIds();

			const wuerfel: () => number = seededRoll(13);
			for (let i = 1; i <= TICKS; i++) {
				await World.update({ currentTick: start + i }, { where: { id: WORLD_ID } });
				await tickWorld(start + i, { roll: wuerfel, cityIds: staedte });
			}
		},
		20 * 60 * 1000
	);

	it('beide Städte haben gelebt', async () => {
		for (const stadtId of staedte) {
			expect(
				await Character.count({ where: { RegionId: stadtId, deathTick: null } })
			).toBeGreaterThan(0);
		}
	});

	it('wer angestellt ist, arbeitet in der eigenen Stadt', async () => {
		const stellen = await Employment.findAll();
		for (const stelle of stellen) {
			const person = await Character.findByPk(stelle.dataValues.EmployeeCharacterId);
			const haus = await Building.findByPk(stelle.dataValues.BuildingId);
			expect(await stadtVonGrund(haus!.dataValues.PlotId!)).toBe(person!.dataValues.RegionId);
		}
	});

	it('wer pachtet, pachtet im eigenen Umland', async () => {
		const pachten = await Lease.findAll();
		expect(pachten.length).toBeGreaterThan(0);
		for (const pacht of pachten) {
			const person = await Character.findByPk(pacht.dataValues.CharacterId);
			expect(await stadtVonGrund(pacht.dataValues.PlotId)).toBe(person!.dataValues.RegionId);
		}
	});

	it('wer Grund und Häuser besitzt, besitzt sie in der eigenen Stadt', async () => {
		const grund = await Plot.findAll({ where: { ownerType: 'CHARACTER' } });
		for (const stueck of grund) {
			const person = await Character.findByPk(stueck.dataValues.OwnerCharacterId!);
			expect(await regionService.cityOf(stueck.dataValues.RegionId)).toBe(
				person!.dataValues.RegionId
			);
		}
		const haeuser = await Building.findAll({ where: { ownerType: 'CHARACTER' } });
		for (const haus of haeuser) {
			const person = await Character.findByPk(haus.dataValues.OwnerCharacterId!);
			expect(await stadtVonGrund(haus.dataValues.PlotId!)).toBe(person!.dataValues.RegionId);
		}
	});

	it('wer wohnt, wohnt in der eigenen Stadt', async () => {
		const bewohner = await Character.findAll({ where: { deathTick: null } });
		for (const person of bewohner) {
			if (!person.dataValues.HomeBuildingId) continue;
			const haus = await Building.findByPk(person.dataValues.HomeBuildingId);
			expect(await stadtVonGrund(haus!.dataValues.PlotId!)).toBe(person.dataValues.RegionId);
		}
	});

	it('Ehen und Kinder bleiben in der Stadt', async () => {
		const alle = await Character.findAll();
		const ort = new Map(alle.map((p) => [p.dataValues.id, p.dataValues.RegionId]));
		for (const person of alle) {
			if (person.dataValues.spouseId) {
				expect(ort.get(person.dataValues.spouseId)).toBe(person.dataValues.RegionId);
			}
			if (person.dataValues.motherId && ort.has(person.dataValues.motherId)) {
				expect(ort.get(person.dataValues.motherId)).toBe(person.dataValues.RegionId);
			}
		}
	});
});
