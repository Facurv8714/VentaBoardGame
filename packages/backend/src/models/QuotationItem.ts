import { DataTypes, Model, ForeignKey } from 'sequelize';
import sequelize from '../config/sequelize.js';
import Quotation from './Quotation.js';
import Product from './Product.js';

export class QuotationItem extends Model {
  public id!: number;
  public quotation_id!: ForeignKey<number>;
  public product_id!: ForeignKey<number>;
  public quantity!: number;
  public unit_price!: number;
  public line_total!: number | null;
  public discount_percent!: number;
  public notes!: string | null;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

QuotationItem.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    quotation_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Quotation,
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    product_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Product,
        key: 'id',
      },
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    unit_price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    line_total: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
    },
    discount_percent: {
      type: DataTypes.DECIMAL(5, 2),
      defaultValue: 0,
    },
    notes: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'quotation_items',
    indexes: [
      { fields: ['quotation_id'] },
      { fields: ['product_id'] },
    ],
  }
);

export default QuotationItem;
