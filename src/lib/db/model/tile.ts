import { DataTypes, type Model, type ModelStatic } from 'sequelize';
import {
	TILE_POSITION_INDEX,
	type TileAttributes,
	type TileCreationAttributes
} from '$lib/db/attributes/tile.attributes';
import { TERRAINS } from '$lib/db/attributes/enums';
import { sequelize } from '$lib/db/sequelize';

export const Tile: ModelStatic<Model<TileAttributes, TileCreationAttributes>> = sequelize.define(
	'tile',
	{
		id: { type: DataTypes.STRING, primaryKey: true, allowNull: false },
		q: { type: DataTypes.INTEGER, allowNull: false },
		r: { type: DataTypes.INTEGER, allowNull: false },
		terrain: { type: DataTypes.STRING, allowNull: false, validate: { isIn: [[...TERRAINS]] } },
		RegionId: { type: DataTypes.STRING, allowNull: true, defaultValue: null }
	},
	{
		timestamps: true,
		// Eine Lage, eine Kachel — sonst stünden zwei Landschaften übereinander.
		indexes: [{ name: TILE_POSITION_INDEX, unique: true, fields: ['q', 'r'] }]
	}
);
