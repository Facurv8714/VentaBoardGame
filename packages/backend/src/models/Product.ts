import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/sequelize.js';

export class Product extends Model {
  public id!: number;
  public name!: string;
  public value_clp!: number;
  public value_arg!: number;
  public sale_price!: number;
  public profit!: number;
  public observation!: string | null;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Product.init(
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
    value_clp: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },
    value_arg: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },
    sale_price: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },
    profit: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },
    observation: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'products',
    indexes: [
      { fields: ['name'] },
    ],
  }
);

export default Product;
