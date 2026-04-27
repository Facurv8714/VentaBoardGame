import Sale from '../models/Sale.js';
import Product from '../models/Product.js';
import Customer from '../models/Customer.js';
import sequelize from '../config/sequelize.js';
import { Op } from 'sequelize';
import { AppError } from '../middleware/errorHandler.js';

interface DateRangeFilters {
  dateFrom?: string;
  dateTo?: string;
}

export class SalesService {
  private generateSaleNumber(): string {
    const date = new Date();
    const dateStr = date.toISOString().split('T')[0].replace(/-/g, '');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `S-${dateStr}-${random}`;
  }

  async getAllSales(filters?: {
    status?: string;
    channel?: string;
    customerId?: number;
    dateFrom?: string;
    dateTo?: string;
  }) {
    const where: any = {};

    if (filters?.status) where.status = filters.status;
    if (filters?.channel) where.sales_channel = filters.channel;
    if (filters?.customerId) where.customer_id = filters.customerId;
    Object.assign(where, this.buildDateRangeClause(filters));

    return Sale.findAll({
      where,
      include: [
        { model: Product, attributes: ['id', 'name', 'sale_price', 'value_arg', 'profit'] },
        { model: Customer, attributes: ['id', 'name', 'email'] },
      ],
      order: [['created_at', 'DESC']],
    });
  }

  async getSaleById(id: number) {
    const sale = await Sale.findByPk(id, {
      include: [
        { model: Product },
        { model: Customer },
      ],
    });

    if (!sale) {
      throw new AppError(404, `Sale with ID ${id} not found`);
    }
    return sale;
  }

  async createSale(data: any) {
    const transaction = await sequelize.transaction();

    try {
      this.validateSalePayload(data, true);

      // Validate product exists
      const product = await Product.findByPk(data.product_id);
      if (!product) {
        throw new AppError(404, `Product with ID ${data.product_id} not found`);
      }

      // Validate customer exists if provided
      if (data.customer_id) {
        const customer = await Customer.findByPk(data.customer_id);
        if (!customer) {
          throw new AppError(404, `Customer with ID ${data.customer_id} not found`);
        }
      }

      const saleNumber = this.generateSaleNumber();
      const totalAmount = Number(data.quantity) * Number(data.price);
      
      // Calculate profit
      const cost = data.cost ? Number(data.cost) * Number(data.quantity) : 0;
      const profit = totalAmount - cost;
      const profitPercentage = cost > 0 ? (profit / cost) * 100 : 0;

      // Handle deposit paid date
      const depositPaidDate = data.deposit_paid ? new Date() : null;

      const sale = await Sale.create(
        {
          sale_number: saleNumber,
          product_id: data.product_id,
          customer_id: data.customer_id || null,
          quantity: data.quantity,
          price: data.price,
          total_amount: totalAmount,
          deposit_amount: data.deposit_amount || 0,
          deposit_paid: data.deposit_paid || false,
          deposit_paid_date: depositPaidDate,
          cost: data.cost || null,
          profit: profit,
          profit_percentage: profitPercentage,
          sales_channel: data.sales_channel,
          delivery_status: data.delivery_status || 'pending',
          delivery_date: data.delivery_date || null,
          delivery_notes: data.delivery_notes,
          store_location: data.store_location,
          comments: data.comments,
          status: data.status || 'pending',
        },
        { transaction }
      );

      await transaction.commit();
      return this.getSaleById(sale.id);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async updateSale(id: number, data: any) {
    const sale = await this.getSaleById(id);
    const transaction = await sequelize.transaction();

    try {
      this.validateSalePayload(data, false);
      let updates: any = { ...data };

      // Recalculate totals and profit if any pricing component changed
      if (data.quantity !== undefined || data.price !== undefined || data.cost !== undefined) {
        const quantity = data.quantity ?? sale.quantity;
        const price = data.price ?? sale.price;
        updates.total_amount = quantity * price;

        // Recalculate profit
        const cost = data.cost ?? sale.cost;
        const newProfit = updates.total_amount - (cost ? cost * quantity : 0);
        const newProfitPercentage = cost ? (newProfit / (cost * quantity)) * 100 : 0;

        updates.profit = newProfit;
        updates.profit_percentage = newProfitPercentage;
      }

      // Handle deposit paid date
      if (data.deposit_paid !== undefined) {
        updates.deposit_paid_date = data.deposit_paid ? new Date() : null;
      }

      const updated = await sale.update(updates, { transaction });
      await transaction.commit();

      return this.getSaleById(id);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async deleteSale(id: number) {
    const sale = await this.getSaleById(id);
    await sale.destroy();
    return { message: 'Sale deleted successfully' };
  }

  async getSalesStatistics(filters?: { dateFrom?: string; dateTo?: string }) {
    const where: any = this.buildDateRangeClause(filters);

    const sales = await Sale.findAll({ where });

    const stats = {
      totalSales: sales.length,
      totalRevenue: 0,
      totalProfit: 0,
      averageSaleValue: 0,
      pendingDeposits: 0,
      depositedAmount: 0,
      byChannel: {} as Record<string, number>,
    };

    sales.forEach((sale) => {
      stats.totalRevenue += Number(sale.total_amount);
      stats.totalProfit += Number(sale.profit || 0);
      stats.pendingDeposits += !sale.deposit_paid ? Number(sale.deposit_amount) : 0;
      stats.depositedAmount += sale.deposit_paid ? Number(sale.deposit_amount) : 0;

      const channel = sale.sales_channel || 'unknown';
      stats.byChannel[channel] = (stats.byChannel[channel] || 0) + 1;
    });

    if (sales.length > 0) {
      stats.averageSaleValue = stats.totalRevenue / sales.length;
    }

    return stats;
  }

  async getSalesByChannel(filters?: { dateFrom?: string; dateTo?: string }) {
    const sales = await this.getAllSales(filters);
    const byChannel: Record<string, any> = {};

    sales.forEach((sale) => {
      const channel = sale.sales_channel || 'undefined';
      if (!byChannel[channel]) {
        byChannel[channel] = { count: 0, revenue: 0, profit: 0 };
      }
      byChannel[channel].count += 1;
      byChannel[channel].revenue += Number(sale.total_amount);
      byChannel[channel].profit += Number(sale.profit || 0);
    });

    return byChannel;
  }

  async getRevenueTrend(filters?: { dateFrom?: string; dateTo?: string }) {
    const sales = await this.getAllSales(filters);
    const trend: Record<string, { date: string; revenue: number; profit: number; salesCount: number }> = {};

    sales.forEach((sale) => {
      const createdAt = (sale as Sale & { createdAt?: Date; created_at?: Date }).createdAt
        ?? (sale as Sale & { createdAt?: Date; created_at?: Date }).created_at;

      if (!createdAt) {
        throw new AppError(500, 'Sale timestamp is missing');
      }

      const dateKey = new Date(createdAt).toISOString().split('T')[0];

      if (!trend[dateKey]) {
        trend[dateKey] = {
          date: dateKey,
          revenue: 0,
          profit: 0,
          salesCount: 0,
        };
      }

      trend[dateKey].revenue += Number(sale.total_amount);
      trend[dateKey].profit += Number(sale.profit || 0);
      trend[dateKey].salesCount += 1;
    });

    return Object.values(trend)
      .map((entry) => ({
        ...entry,
        revenue: Number(entry.revenue.toFixed(2)),
        profit: Number(entry.profit.toFixed(2)),
      }))
      .sort((left, right) => left.date.localeCompare(right.date));
  }

  private buildDateRangeClause(filters?: DateRangeFilters) {
    if (!filters?.dateFrom && !filters?.dateTo) {
      return {};
    }

    const createdAt: Record<symbol, Date> = {};

    if (filters.dateFrom) {
      createdAt[Op.gte] = this.normalizeDateBoundary(filters.dateFrom, 'start');
    }

    if (filters.dateTo) {
      createdAt[Op.lte] = this.normalizeDateBoundary(filters.dateTo, 'end');
    }

    return { created_at: createdAt };
  }

  private normalizeDateBoundary(value: string, boundary: 'start' | 'end') {
    const date = new Date(value);

    // Date-only filters should cover the full calendar day instead of midnight only.
    if (!value.includes('T')) {
      if (boundary === 'start') {
        date.setHours(0, 0, 0, 0);
      } else {
        date.setHours(23, 59, 59, 999);
      }
    }

    return date;
  }

  private validateSalePayload(data: any, requireCoreFields: boolean) {
    if (!data || typeof data !== 'object') {
      throw new AppError(400, 'Sale payload is required');
    }

    if (requireCoreFields) {
      if (!data.product_id) {
        throw new AppError(400, 'product_id is required');
      }

      if (data.quantity === undefined) {
        throw new AppError(400, 'quantity is required');
      }

      if (data.price === undefined) {
        throw new AppError(400, 'price is required');
      }
    }

    if (data.quantity !== undefined && (!Number.isInteger(Number(data.quantity)) || Number(data.quantity) <= 0)) {
      throw new AppError(400, 'quantity must be a positive integer');
    }

    if (data.price !== undefined && Number(data.price) < 0) {
      throw new AppError(400, 'price cannot be negative');
    }

    if (data.cost !== undefined && Number(data.cost) < 0) {
      throw new AppError(400, 'cost cannot be negative');
    }

    if (data.deposit_amount !== undefined && Number(data.deposit_amount) < 0) {
      throw new AppError(400, 'deposit_amount cannot be negative');
    }
  }
}

export default new SalesService();
