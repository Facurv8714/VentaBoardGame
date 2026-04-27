import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/sequelize.js';

export class AppSettings extends Model {
  public id!: number;
  public dollar_clp!: number | null;
  public dollar_arg!: number | null;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

AppSettings.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
    },
    dollar_clp: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
    },
    dollar_arg: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'app_settings',
  }
);

export default AppSettings;
