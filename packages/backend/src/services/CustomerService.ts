import Customer from '../models/Customer.js';
import { Op } from 'sequelize';
import Quotation from '../models/Quotation.js';
import QuotationItem from '../models/QuotationItem.js';
import Product from '../models/Product.js';
import { AppError } from '../middleware/errorHandler.js';

export class CustomerService {
  async getAllCustomers(filters?: { active?: boolean; country?: string; search?: string }) {
    const where: any = {};
    
    if (filters?.active !== undefined) {
      where.is_active = filters.active;
    }
    
    if (filters?.country) {
      where.country = filters.country;
    }
    
    if (filters?.search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${filters.search}%` } },
        { email: { [Op.iLike]: `%${filters.search}%` } },
        { company_name: { [Op.iLike]: `%${filters.search}%` } },
      ];
    }

    return Customer.findAll({ where, order: [['name', 'ASC']] });
  }

  async getCustomerById(id: number) {
    const customer = await Customer.findByPk(id);
    if (!customer) {
      throw new AppError(404, `Customer with ID ${id} not found`);
    }
    return customer;
  }

  async getCustomerQuotations(id: number) {
    await this.getCustomerById(id);

    return Quotation.findAll({
      where: { customer_id: id },
      include: [{ model: QuotationItem, include: [Product] }],
      order: [['created_at', 'DESC']],
    });
  }

  async createCustomer(data: any) {
    if (!data.name) {
      throw new AppError(400, 'Customer name is required');
    }

    // Check for duplicate email if provided
    if (data.email) {
      const existingEmail = await Customer.findOne({ where: { email: data.email } });
      if (existingEmail) {
        throw new AppError(409, `Customer with email ${data.email} already exists`);
      }
    }

    return Customer.create(data);
  }

  async updateCustomer(id: number, data: any) {
    const customer = await this.getCustomerById(id);
    
    // Check for email conflicts if updating email
    if (data.email && data.email !== customer.email) {
      const existingEmail = await Customer.findOne({ where: { email: data.email } });
      if (existingEmail) {
        throw new AppError(409, `Customer with email ${data.email} already exists`);
      }
    }

    return customer.update(data);
  }

  async deleteCustomer(id: number) {
    const customer = await this.getCustomerById(id);
    await customer.destroy();
    return { message: 'Customer deleted successfully' };
  }

  async getActiveCustomers() {
    return Customer.findAll({ where: { is_active: true }, order: [['name', 'ASC']] });
  }
}

export default new CustomerService();
