import { DataTypes, type QueryInterface } from 'sequelize';

/**
 * **Wer einen Ort gegründet hat, und wann** (0.16.0, Punkt 119).
 *
 * Ein Dorf gründet man einmal im Leben — dafür muss die Welt sich merken, wer es schon getan
 * hat. Grünau und sein Umland bekommen nichts: Sie stehen seit Weltbeginn, gegründet hat sie
 * niemand, den es gibt.
 */
export async function up(queryInterface: QueryInterface): Promise<void> {
	const spalten = await queryInterface.describeTable('regions');
	if (!spalten.FounderCharacterId) {
		await queryInterface.addColumn('regions', 'FounderCharacterId', {
			type: DataTypes.STRING,
			allowNull: true,
			defaultValue: null
		});
	}
	if (!spalten.foundedTick) {
		await queryInterface.addColumn('regions', 'foundedTick', {
			type: DataTypes.INTEGER,
			allowNull: true,
			defaultValue: null
		});
	}
}

export async function down(queryInterface: QueryInterface): Promise<void> {
	await queryInterface.removeColumn('regions', 'foundedTick');
	await queryInterface.removeColumn('regions', 'FounderCharacterId');
}
