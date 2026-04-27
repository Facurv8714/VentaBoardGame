import { DataTypes, Model, ForeignKey } from 'sequelize';
import sequelize from '../config/sequelize.js';
import Customer from './Customer.js';

export class Quotation extends Model {
  public id!: number;
  public quotation_number!: string;
  public customer_id!: ForeignKey<number>;
  public total_amount_clp!: number | null;
  public total_amount_arg!: number | null;
  public total_amount_sale!: number | null;
  public discount_percent!: number;
  public discount_amount!: number | null;
  public tax_amount!: number | null;
  public final_amount!: number | null;
  public status!: string;
  public notes!: string | null;
  public validity_days!: number;
  public valid_until!: Date | null;
  public sent_at!: Date | null;
  public accepted_at!: Date | null;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Quotation.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    quotation_number: {
      type: DataTypes.STRING(50),
      unique: true,
      allowNull: false,
    },
    customer_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Customer,
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    total_amount_clp: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
    },
    total_amount_arg: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
    },
    total_amount_sale: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
    },
    discount_percent: {
      type: DataTypes.DECIMAL(5, 2),
      defaultValue: 0,
    },
    discount_amount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
    },
    tax_amount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
    },
    final_amount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
    },
    status: {
      type: DataTypes.STRING(50),
      defaultValue: 'draft',
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    validity_days: {
      type: DataTypes.INTEGER,
      defaultValue: 30,
    },
    valid_until: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    sent_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    accepted_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'quotations',
    indexes: [
      { fields: ['customer_id'] },
      { fields: ['status'] },
      { fields: ['created_at'] },
      { fields: ['quotation_number'] },
    ],
  }
);

export default Quotation;
