import Customer from '../models/Customer.js';
import { Op } from 'sequelize';
import { AppError } from '../middleware/errorHandler.js';

export class CustomerService {
  async getAllCustomers(filters?: { province?: string; search?: string }) {
    const where: any = {};

    if (filters?.province) {
      where.province = filters.province;
    }

    if (filters?.search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${filters.search}%` } },
        { email: { [Op.iLike]: `%${filters.search}%` } },
        { phone: { [Op.iLike]: `%${filters.search}%` } },
        { province: { [Op.iLike]: `%${filters.search}%` } },
      ];
    }

    return Customer.findAll({
      where,
      order: [['name', 'ASC']],
    });
  }

  async getCustomerById(id: number) {
    const customer = await Customer.findByPk(id);
    if (!customer) {
      throw new AppError(404, `Customer with ID ${id} not found`);
    }
    return customer;
  }

  async createCustomer(data: any) {
    if (!data.name) {
      throw new AppError(400, 'Customer name is required');
    }

    // Normalizar email
    if (data.email) {
      data.email = data.email.trim().toLowerCase();
    }

    // Check duplicate email
    if (data.email) {
      const existingEmail = await Customer.findOne({
        where: { email: data.email },
      });

      if (existingEmail) {
        throw new AppError(409, `Customer with email ${data.email} already exists`);
      }
    }

    return Customer.create(data);
  }

  async updateCustomer(id: number, data: any) {
    const customer = await this.getCustomerById(id);

    if (data.email) {
      data.email = data.email.trim().toLowerCase();
    }

    // Check email conflict
    if (data.email && data.email !== customer.email) {
      const existingEmail = await Customer.findOne({
        where: { email: data.email },
      });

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
}

export default new CustomerService();