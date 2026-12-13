import { DataTypes, type QueryInterface } from 'sequelize';

/**
 * **Wohnsitz und Aufenthalt werden zweierlei** (0.11.11, Punkt 41).
 *
 * `RegionId` hieß bis hierher beides: wo jemand wohnt und wo er ist. Mit einer Stadt war das
 * dasselbe. Für das Reisen braucht es den Aufenthalt als eigene Angabe, dazu Ziel und
 * Ankunfts-Tick einer Reise (`KONZEPT.md`, Abschnitt 2: „Ein reisender Charakter ist derselbe
 * Fall" wie eine Ladung unterwegs). `RegionId` bleibt der Wohnsitz.
 *
 * **Geburts- und Sterbeort** kommen gleich mit, weil sie mit zwei Städten etwas bedeuten und
 * sich später nicht mehr beschaffen lassen.
 *
 * **Was die laufende Welt bekommt:**
 *
 * - Aufenthalt = Wohnsitz. Bis heute ist niemand gereist.
 * - Geburtsort = Wohnsitz für alle, die hier geboren sind — das sagt `arrivedTick` seit 5.24
 *   (null heißt: hier geboren). Wer zugezogen ist, kam von hinter dem Kartenrand; sein
 *   Geburtsort bleibt leer, und das ist die richtige Antwort, nicht eine fehlende.
 * - Sterbeort = Wohnsitz für alle Toten, aus demselben Grund wie beim Aufenthalt.
 */
export async function up(queryInterface: QueryInterface): Promise<void> {
	const spalten = await queryInterface.describeTable('characters');
	const neu: [string, typeof DataTypes.STRING | typeof DataTypes.INTEGER][] = [
		['LocationRegionId', DataTypes.STRING],
		['TravelDestinationId', DataTypes.STRING],
		['travelArrivalTick', DataTypes.INTEGER],
		['BirthRegionId', DataTypes.STRING],
		['DeathRegionId', DataTypes.STRING]
	];
	for (const [name, typ] of neu) {
		if (!spalten[name]) {
			await queryInterface.addColumn('characters', name, {
				type: typ,
				allowNull: true,
				defaultValue: null
			});
		}
	}

	const db = queryInterface.sequelize;
	await db.query(
		`UPDATE characters SET LocationRegionId = RegionId WHERE LocationRegionId IS NULL`
	);
	await db.query(
		`UPDATE characters SET BirthRegionId = RegionId
		WHERE BirthRegionId IS NULL AND arrivedTick IS NULL`
	);
	await db.query(
		`UPDATE characters SET DeathRegionId = RegionId
		WHERE DeathRegionId IS NULL AND deathTick IS NOT NULL`
	);
}

export async function down(queryInterface: QueryInterface): Promise<void> {
	for (const name of [
		'LocationRegionId',
		'TravelDestinationId',
		'travelArrivalTick',
		'BirthRegionId',
		'DeathRegionId'
	]) {
		await queryInterface.removeColumn('characters', name);
	}
}
