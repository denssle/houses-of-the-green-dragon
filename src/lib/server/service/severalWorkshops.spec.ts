import { beforeEach, describe, expect, it } from 'vitest';
import { randomUUID } from 'node:crypto';
import { sequelize } from '$lib/db/sequelize';
import '$lib/db/db';
import { Building } from '$lib/db/model/building';
import { Character } from '$lib/db/model/character';
import { Inventory } from '$lib/db/model/inventory';
import { Lease } from '$lib/db/model/lease';
import { Plot } from '$lib/db/model/plot';
import { BuildingStock, ShopOffer } from '$lib/db/model/shop';
import { World } from '$lib/db/model/world';
import { WORLD_ID } from '$lib/db/attributes/world.attributes';
import { findStartRegionId, seedWorld } from '$lib/db/seed';
import { seededRoll } from '$lib/game/testRoll';
import { yearsToTicks } from '$lib/game/time';
import { inventoryCapacity } from '$lib/game/inventory.logic';
import * as buildingService from '$lib/server/service/buildingService';
import * as npcService from '$lib/server/service/npcService';

/**
 * **Wer mehrere Betriebe hat, nutzt sie auch** (0.14.1). Nachgestellt ist Hartmut aus Grünau:
 * Bäckerei, Zimmerei und eine Erzpacht; am Markt liegt Holz, aber kein Brett.
 */

const BAECKEREI = 5;
const ZIMMEREI = 9;
const ALCHEMISTENKUECHE = 12;
const STEINMETZHUETTE = 10;

let stadtId: string;
let tick: number;
let marktId: string;

async function unternehmer(): Promise<string> {
	const id: string = randomUUID();
	await Character.create({
		id,
		firstName: 'Hartmut',
		role: 'NPC',
		gender: 'MALE',
		birthTick: tick - yearsToTicks(40),
		lastTickProcessed: tick,
		satiety: 100,
		lastNeedTick: tick,
		actionPoints: 48,
		money: 2000,
		wornSinceTick: tick,
		RegionId: stadtId,
		// Er hat ein Dach — sonst zöge er zuerst in die Unterkunft.
		HomeBuildingId: (await Building.findOne({ where: { optionId: 3 } }))!.dataValues.id,
		// Eigenbrötler: Er wirbt nicht, und die Frage hier ist sein Betrieb.
		sociability: -100
	});
	return id;
}

async function betrieb(besitzer: string, optionId: number, id: string): Promise<string> {
	const plotId: string = randomUUID();
	await Plot.create({
		id: plotId,
		address: `Probe ${id}`,
		type: 'BUILDING_LAND',
		RegionId: stadtId,
		ownerType: 'CHARACTER',
		OwnerCharacterId: besitzer
	});
	await Building.create({
		id,
		name: `Betrieb ${optionId}`,
		optionId,
		condition: 100,
		lastConditionTick: tick,
		PlotId: plotId,
		ownerType: 'CHARACTER',
		OwnerCharacterId: besitzer,
		// Der Aushang hängt schon — sonst wäre das Aushängen die erste Handlung.
		offeredWage: 3
	});
	return id;
}

async function amMarkt(itemId: string, quantity: number, pricePerUnit: number): Promise<void> {
	const verkaeufer = (await Character.findOne({ where: { firstName: 'Alheid' } }))!;
	await ShopOffer.create({
		id: randomUUID(),
		BuildingId: marktId,
		SellerCharacterId: verkaeufer.dataValues.id,
		itemId,
		quantity,
		pricePerUnit
	});
}

async function handeln(id: string, ticks: number): Promise<string[]> {
	const getan: string[] = [];
	for (let i = 0; i < ticks; i++) {
		const ausgang = await npcService.ausfuehren(id, tick);
		getan.push(ausgang.action);
	}
	return getan;
}

beforeEach(async () => {
	await sequelize.sync({ force: true });
	await seedWorld(seededRoll(11));
	tick = (await World.findByPk(WORLD_ID))!.dataValues.currentTick;
	stadtId = await findStartRegionId();
	marktId = (await Building.findOne({ where: { optionId: 6 } }))!.dataValues.id;
});

describe('Wer mehrere Betriebe hat', () => {
	it('sägt, wenn der Stadt Bretter fehlen — statt zu ernten oder nur zu backen', async () => {
		const hartmut = await unternehmer();
		// Die Bäckerei steht vorn; bis 0.14.0 war sie deshalb der einzige Betrieb, den er sah.
		await betrieb(hartmut, BAECKEREI, 'a-baeckerei');
		const zimmerei = await betrieb(hartmut, ZIMMEREI, 'b-zimmerei');
		const grube = (await Plot.findOne({ where: { resourceType: 'ORE' } }))!;
		await Lease.create({
			PlotId: grube.dataValues.id,
			CharacterId: hartmut,
			sinceTick: tick
		});
		await amMarkt('WOOD', 1400, 2);
		await amMarkt('BREAD', 700, 4);

		const getan = await handeln(hartmut, 3);

		expect(getan).toEqual(['BUY_INPUT', 'CRAFT', 'SELL']);
		const schild = await ShopOffer.findOne({ where: { itemId: 'PLANK' } });
		expect(schild?.dataValues.BuildingId).toBe(zimmerei);
		// Auf Vorrat gekauft: vier Durchgänge zu zwei Stämmen, einer ist versägt.
		const holz = await Inventory.findOne({ where: { CharacterId: hartmut, itemId: 'WOOD' } });
		expect(holz?.dataValues.quantity).toBe(6);
	});

	it('braut in der Alchemistenküche, wofür die Kräuter reichen', async () => {
		// Zwei Kräuter genügen für einen Trank, nicht für ein Duftwasser (drei).
		const hartmut = await unternehmer();
		const kueche = await betrieb(hartmut, ALCHEMISTENKUECHE, 'a-kueche');
		await Inventory.create({ CharacterId: hartmut, itemId: 'HERBS', quantity: 2 });

		const ausgang = await npcService.ausfuehren(hartmut, tick);

		expect(ausgang).toMatchObject({ action: 'CRAFT' });
		const lager = await BuildingStock.findAll({ where: { BuildingId: kueche } });
		expect(lager.map((posten) => posten.dataValues.itemId)).toEqual(['TONIC']);
	});

	it('verkauft den Trank nicht wieder, den er sich auf Vorrat gekauft hat', async () => {
		const hartmut = await unternehmer();
		await Inventory.create({ CharacterId: hartmut, itemId: 'TONIC', quantity: 1 });
		await amMarkt('TONIC', 5, 10);

		const getan = await handeln(hartmut, 4);

		expect(getan).not.toContain('SELL');
		expect(getan).not.toContain('BUY_TONIC');
	});
});

describe('Wer Hunger hat und eine volle Kammer', () => {
	async function hungrigMit(frei: number, ware = 'PLANK'): Promise<string> {
		const id = await unternehmer();
		const haus = (await Character.findByPk(id))!.dataValues.HomeBuildingId;
		const platz: number = inventoryCapacity(await buildingService.storageAtHome(haus, tick));
		await Character.update({ satiety: 10 }, { where: { id } });
		await Inventory.create({ CharacterId: id, itemId: ware, quantity: platz - frei });
		await amMarkt('BREAD', 50, 4);
		return id;
	}

	it('kauft so viel Brot, wie noch hineinpasst', async () => {
		const id = await hungrigMit(3);
		expect(await handeln(id, 2)).toEqual(['BUY_FOOD', 'EAT']);
	});

	it('macht erst Platz, wenn gar nichts mehr hineinpasst', async () => {
		const id = await hungrigMit(0);
		expect(await handeln(id, 3)).toEqual(['SELL', 'BUY_FOOD', 'EAT']);
	});

	it('gibt dafür auch her, was er selbst verarbeiten wollte — und bei übervoller Kammer genug', async () => {
		// Baldemar aus dem Messlauf: Alles in seiner Kammer war verplant, also galt nichts als
		// übrig, und er verhungerte mit 738 Münzen. Das Mehl gehört hier der eigenen Bäckerei.
		const id = await hungrigMit(-12, 'FLOUR');
		await betrieb(id, BAECKEREI, 'a-baeckerei');
		expect(await handeln(id, 3)).toEqual(['SELL', 'BUY_FOOD', 'EAT']);
	});
});

describe('Ausbaumaterial (0.14.2)', () => {
	async function meister(geld: number): Promise<string> {
		const id = await unternehmer();
		// Ehrgeizig und fleißig — sonst denkt er an keinen Ausbau.
		await Character.update({ money: geld, ambition: 80, diligence: 80 }, { where: { id } });
		return id;
	}

	it('gibt angespartes Material her, wenn er den Rest nicht bezahlen kann', async () => {
		// Sigward: sechzehn Bretter für die Bäckerei, Quader und Eisen außer Reichweite.
		const id = await meister(60);
		await betrieb(id, BAECKEREI, 'a-baeckerei');
		await Inventory.create({ CharacterId: id, itemId: 'PLANK', quantity: 16 });
		await Inventory.create({ CharacterId: id, itemId: 'FLOUR', quantity: 4 });
		await amMarkt('BLOCK', 50, 8);
		await amMarkt('IRON', 50, 9);

		const getan = await handeln(id, 3);

		expect(getan).not.toContain('BUY_UPGRADE_MATERIAL');
		const schild = await ShopOffer.findOne({ where: { SellerCharacterId: id, itemId: 'PLANK' } });
		expect(schild?.dataValues.BuildingId).toBe(marktId);
	});

	it('nimmt für den Ausbau die eigene Ware vom Markt, statt sie vergeblich zu suchen', async () => {
		// Hedwig: Die Quader für ihre Steinmetzhütte lagen alle an ihrem eigenen Stand.
		const id = await meister(400);
		await betrieb(id, STEINMETZHUETTE, 'a-steinmetz');
		// Ein eigenes Großhaus, damit die Kammer die Frage nicht vorwegnimmt.
		const haus = await betrieb(id, 1, 'b-haus');
		await Building.update({ level: 3, offeredWage: null }, { where: { id: haus } });
		await Character.update({ HomeBuildingId: haus }, { where: { id } });
		await Inventory.create({ CharacterId: id, itemId: 'PLANK', quantity: 15 });
		await Inventory.create({ CharacterId: id, itemId: 'STONE', quantity: 4 });
		await ShopOffer.create({
			id: randomUUID(),
			BuildingId: marktId,
			SellerCharacterId: id,
			itemId: 'BLOCK',
			quantity: 40,
			pricePerUnit: 8
		});
		await amMarkt('IRON', 50, 9);

		const getan = await handeln(id, 4);

		// Vom Markt geholt; was sie über die acht Quader hinaus hat, steht danach in ihrem Laden.
		expect(
			await ShopOffer.findOne({
				where: { SellerCharacterId: id, itemId: 'BLOCK', BuildingId: marktId }
			})
		).toBe(null);
		expect(getan).toContain('UPGRADE_WORKSHOP');
	});
});

describe('Ein zweiter Betrieb (0.15.0)', () => {
	it('gründet, wer Geld hat, eine Alchemistenküche, wenn Kräuter da sind und Tränke fehlen', async () => {
		// Grünau im Dezember 2026: 4800 Kräuter am Markt, zwölf Tränke, und daneben fünf Leute
		// mit zusammen über 5000 Münzen, die nichts vorhatten.
		const hartmut = await unternehmer();
		await Character.update({ ambition: 80, diligence: 80 }, { where: { id: hartmut } });
		// Schon ausgebaut — sonst ginge der Ausbau vor.
		await betrieb(hartmut, BAECKEREI, 'a-baeckerei');
		await Building.update({ level: 2 }, { where: { id: 'a-baeckerei' } });
		await Inventory.create({ CharacterId: hartmut, itemId: 'FLOUR', quantity: 4 });
		await amMarkt('HERBS', 500, 2);
		await amMarkt('BREAD', 500, 4);
		await amMarkt('PLANK', 50, 6);
		await amMarkt('BLOCK', 50, 8);
		await amMarkt('IRON', 50, 9);

		// Er wohnt in der Unterkunft und trägt das Material in mehreren Gängen heim.
		const getan = await handeln(hartmut, 16);

		expect(getan).toContain('BUY_PLOT');
		expect(getan).toContain('BUILD');
		const neu = await Building.findOne({
			where: { OwnerCharacterId: hartmut, optionId: ALCHEMISTENKUECHE }
		});
		expect(neu).not.toBeNull();
	});

	it('gründet nichts, wovon die Stadt genug hat', async () => {
		const hartmut = await unternehmer();
		await Character.update({ ambition: 80, diligence: 80 }, { where: { id: hartmut } });
		// Schon ausgebaut — sonst ginge der Ausbau vor.
		await betrieb(hartmut, BAECKEREI, 'a-baeckerei');
		await Building.update({ level: 2 }, { where: { id: 'a-baeckerei' } });
		await Inventory.create({ CharacterId: hartmut, itemId: 'FLOUR', quantity: 4 });
		await amMarkt('BREAD', 500, 4);

		const getan = await handeln(hartmut, 4);

		expect(getan).not.toContain('BUY_PLOT');
		expect(getan).not.toContain('BUILD');
	});
});
