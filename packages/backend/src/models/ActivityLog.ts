import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/sequelize.js';

export class ActivityLog extends Model {
  public id!: number;
  public entity_type!: string;
  public entity_id!: number | null;
  public action!: string;
  public changes!: Record<string, any> | null;
  public description!: string | null;
  public readonly created_at!: Date;
}

ActivityLog.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    entity_type: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    entity_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    action: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    changes: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'activity_logs',
    timestamps: false,
    createdAt: 'created_at',
    indexes: [
      { fields: ['entity_type', 'entity_id'] },
      { fields: ['created_at'] },
    ],
  }
);

export default ActivityLog;
