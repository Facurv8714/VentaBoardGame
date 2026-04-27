// Export all models
export { default as Product } from './Product.js';
export { default as AppSettings } from './AppSettings.js';
export { default as Customer } from './Customer.js';
export { default as Quotation } from './Quotation.js';
export { default as QuotationItem } from './QuotationItem.js';
export { default as Sale } from './Sale.js';
export { default as ActivityLog } from './ActivityLog.js';

import Product from './Product.js';
import AppSettings from './AppSettings.js';
import Customer from './Customer.js';
import Quotation from './Quotation.js';
import QuotationItem from './QuotationItem.js';
import Sale from './Sale.js';
import ActivityLog from './ActivityLog.js';

Customer.hasMany(Quotation, { foreignKey: 'customer_id' });
Quotation.belongsTo(Customer, { foreignKey: 'customer_id' });

Quotation.hasMany(QuotationItem, { foreignKey: 'quotation_id' });
QuotationItem.belongsTo(Quotation, { foreignKey: 'quotation_id' });

Product.hasMany(QuotationItem, { foreignKey: 'product_id' });
QuotationItem.belongsTo(Product, { foreignKey: 'product_id' });

Product.hasMany(Sale, { foreignKey: 'product_id' });
Sale.belongsTo(Product, { foreignKey: 'product_id' });

Customer.hasMany(Sale, { foreignKey: 'customer_id' });
Sale.belongsTo(Customer, { foreignKey: 'customer_id' });

export const models = {
  Product,
  AppSettings,
  Customer,
  Quotation,
  QuotationItem,
  Sale,
  ActivityLog,
};
