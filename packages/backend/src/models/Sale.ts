import { DataTypes, Model, ForeignKey } from 'sequelize';
import sequelize from '../config/sequelize.js';
import Product from './Product.js';
import Customer from './Customer.js';

export class Sale extends Model {
  public id!: number;
  public sale_number!: string;
  public product_id!: ForeignKey<number>;
  public customer_id!: ForeignKey<number> | null;
  public quantity!: number;
  public price!: number;
  public total_amount!: number;
  public deposit_amount!: number;
  public deposit_paid!: boolean;
  public deposit_paid_date!: Date | null;
  public cost!: number | null;
  public profit!: number | null;
  public profit_percentage!: number | null;
  public sales_channel!: string | null;
  public delivery_status!: string;
  public delivery_date!: Date | null;
  public delivery_notes!: string | null;
  public store_location!: string | null;
  public comments!: string | null;
  public status!: string;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Sale.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    sale_number: {
      type: DataTypes.STRING(50),
      unique: true,
      allowNull: false,
    },
    product_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Product,
        key: 'id',
      },
    },
    customer_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: Customer,
        key: 'id',
      },
      onDelete: 'SET NULL',
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    total_amount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },
    deposit_amount: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0,
    },
    deposit_paid: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    deposit_paid_date: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    cost: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    profit: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
    },
    profit_percentage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
    },
    sales_channel: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    delivery_status: {
      type: DataTypes.STRING(50),
      defaultValue: 'pending',
    },
    delivery_date: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    delivery_notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    store_location: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    comments: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.STRING(50),
      defaultValue: 'pending',
    },
  },
  {
    sequelize,
    tableName: 'sales',
    indexes: [
      { fields: ['product_id'] },
      { fields: ['customer_id'] },
      { fields: ['sales_channel'] },
      { fields: ['status'] },
      { fields: ['created_at'] },
      { fields: ['sale_number'] },
    ],
  }
);

export default Sale;
