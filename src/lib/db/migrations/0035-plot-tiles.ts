import { DataTypes, type QueryInterface } from 'sequelize';

/**
 * **Jedes Grundstück liegt auf einer Kachel** (0.13.0, Punkt 31).
 *
 * Nötig für die Tragfähigkeit: Bauplätze mindern den Ertrag der Kachel, auf der sie liegen,
 * und ist die Stadtkachel voll, wird auf einer Nachbarkachel gebaut. Dafür muss jedes
 * Grundstück wissen, wo es liegt — die Region allein sagt das nicht mehr, sobald eine Stadt
 * mehr als eine Kachel hat.
 *
 * **Was die laufende Welt bekommt:** Bauland liegt auf der Kachel seiner Stadt, Äcker,
 * Wald und Gruben auf der Kachel ihres Umlands. Beides ist bis heute die einzige Lage, die
 * es gibt. Ohne Karte (frische Datenbank vor `seedWorld`) bleibt das Feld leer.
 */
export async function up(queryInterface: QueryInterface): Promise<void> {
	const spalten = await queryInterface.describeTable('plots');
	if (!spalten.TileId) {
		await queryInterface.addColumn('plots', 'TileId', {
			type: DataTypes.STRING,
			allowNull: true,
			defaultValue: null
		});
	}
	// Eine Region liegt bis hierher auf genau einer Kachel — die Zuordnung ist eindeutig.
	await queryInterface.sequelize.query(
		`UPDATE plots SET TileId = (SELECT t.id FROM tiles t WHERE t.RegionId = plots.RegionId)
		WHERE TileId IS NULL`
	);
}

export async function down(queryInterface: QueryInterface): Promise<void> {
	await queryInterface.removeColumn('plots', 'TileId');
}
