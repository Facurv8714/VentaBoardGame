import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/sequelize.js';

export class Customer extends Model {
  public id!: number;
  public name!: string;
  public email!: string | null;
  public phone!: string | null;
  public address!: string | null;
  public city!: string | null;
  public country!: string | null;
  public tax_id!: string | null;
  public company_name!: string | null;
  public notes!: string | null;
  public is_active!: boolean;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Customer.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: true,
      unique: true,
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    city: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    country: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    tax_id: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    company_name: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  },
  {
    sequelize,
    tableName: 'customers',
    indexes: [
      { fields: ['email'] },
      { fields: ['name'] },
      { fields: ['is_active'] },
    ],
  }
);

export default Customer;
