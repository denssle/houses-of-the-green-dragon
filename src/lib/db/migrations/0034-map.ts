import { DataTypes, type QueryInterface, QueryTypes } from 'sequelize';
import type { RegionType } from '$lib/db/attributes/enums';
import { TILE_POSITION_INDEX, tileId } from '$lib/db/attributes/tile.attributes';
import { hexKey } from '$lib/game/hex.logic';
import { generateLandscape, placeCity, TERRAIN_OF_REGION } from '$lib/game/landscape.logic';

/**
 * **Die Karte** (0.12.0, Punkt 31): eine Tabelle für die Kacheln, und die laufende Welt
 * bekommt ihre Landschaft.
 *
 * **Grünau liegt in der Mitte**, sein Umland im Ring darum — in derselben Reihenfolge, in der
 * `seedCity` es für eine neue Welt legt. Hier steht die Reihenfolge als eigene Liste von
 * Namen, damit die Migration nicht an einem Bauplan hängt, der sich später ändern könnte.
 * Umland, das darin nicht vorkommt, folgt nach seinem Alter.
 *
 * **Die Landschaft wird hier erzeugt**, mit `generateLandscape` und der festen Saat. Ändert
 * sich das Verfahren später, behält die laufende Welt ihre Karte: Sie steht ab hier in der
 * Tabelle und wird nie neu gewürfelt.
 *
 * **Ohne Wirkung auf den Ablauf**, weil nichts im Spiel nach der Karte fragt: Die
 * Entfernungen in `regionLinks` werden bis heute nirgends gelesen (nur, welches Umland zu
 * welcher Stadt gehört), und die Karte verbraucht weder Würfel noch UUIDs.
 */
const UMLAND_VON_GRUENAU = [
	'Eichwald',
	'Steinbruch am Hang',
	'Mühlenfeld',
	'Erzgrube',
	'Schafweide',
	'Kräuterwiese'
] as const;

export async function up(queryInterface: QueryInterface): Promise<void> {
	const tabellen: string[] = (await queryInterface.showAllTables()).map(String);
	if (!tabellen.includes('tiles')) {
		await queryInterface.createTable('tiles', {
			id: { type: DataTypes.STRING, primaryKey: true, allowNull: false },
			q: { type: DataTypes.INTEGER, allowNull: false },
			r: { type: DataTypes.INTEGER, allowNull: false },
			terrain: { type: DataTypes.STRING, allowNull: false },
			RegionId: { type: DataTypes.STRING, allowNull: true, defaultValue: null },
			createdAt: { type: DataTypes.DATE, allowNull: false },
			updatedAt: { type: DataTypes.DATE, allowNull: false }
		});
		await queryInterface.addIndex('tiles', ['q', 'r'], {
			name: TILE_POSITION_INDEX,
			unique: true
		});
	}

	const db = queryInterface.sequelize;
	// In einer frischen Datenbank gibt es noch keine Stadt; dann legt `seedWorld` die Karte an.
	const [stadt] = await db.query<{ id: string }>(
		`SELECT id FROM regions WHERE type = 'CITY' ORDER BY createdAt, id LIMIT 1`,
		{ type: QueryTypes.SELECT }
	);
	if (!stadt) return;
	const [schon] = await db.query<{ n: number }>(`SELECT COUNT(*) AS n FROM tiles`, {
		type: QueryTypes.SELECT
	});
	if (Number(schon.n) > 0) return;

	const umland = await db.query<{ id: string; name: string; type: RegionType }>(
		`SELECT r.id, r.name, r.type FROM regionLinks l JOIN regions r ON r.id = l.toRegionId
		WHERE l.fromRegionId = :stadt AND r.type <> 'CITY' ORDER BY r.createdAt, r.id`,
		{ type: QueryTypes.SELECT, replacements: { stadt: stadt.id } }
	);
	const rang = (name: string): number => {
		const stelle: number = (UMLAND_VON_GRUENAU as readonly string[]).indexOf(name);
		return stelle === -1 ? UMLAND_VON_GRUENAU.length : stelle;
	};
	// `sort` ist stabil: Unbekanntes behält seine Altersfolge.
	umland.sort((a, b) => rang(a.name) - rang(b.name));

	const karte = generateLandscape();
	const lage = placeCity({ q: 0, r: 0 }, umland.length);
	const besetzt = new Map<string, { regionId: string; type: RegionType }>();
	besetzt.set(hexKey(lage.stadt), { regionId: stadt.id, type: 'CITY' });
	umland.forEach((ort, i) =>
		besetzt.set(hexKey(lage.umland[i]), { regionId: ort.id, type: ort.type })
	);

	const jetzt = new Date();
	const zeilen = [...karte.entries()].map(([schluessel, art]) => {
		const [q, r] = schluessel.split(',').map(Number);
		const ort = besetzt.get(schluessel);
		return {
			id: tileId(q, r),
			q,
			r,
			terrain: ort ? TERRAIN_OF_REGION[ort.type] : art,
			RegionId: ort?.regionId ?? null,
			createdAt: jetzt,
			updatedAt: jetzt
		};
	});
	await queryInterface.bulkInsert('tiles', zeilen);
}

export async function down(queryInterface: QueryInterface): Promise<void> {
	await queryInterface.dropTable('tiles');
}
