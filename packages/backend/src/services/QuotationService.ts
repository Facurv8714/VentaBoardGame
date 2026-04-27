import Quotation from '../models/Quotation.js';
import QuotationItem from '../models/QuotationItem.js';
import Product from '../models/Product.js';
import Customer from '../models/Customer.js';
import sequelize from '../config/sequelize.js';
import { AppError } from '../middleware/errorHandler.js';

export class QuotationService {
  private generateQuotationNumber(): string {
    const date = new Date();
    const dateStr = date.toISOString().split('T')[0].replace(/-/g, '');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `Q-${dateStr}-${random}`;
  }

  async getAllQuotations(filters?: { status?: string; customerId?: number }) {
    const where: any = {};
    if (filters?.status) where.status = filters.status;
    if (filters?.customerId) where.customer_id = filters.customerId;

    return Quotation.findAll({
      where,
      include: [
        { model: Customer, attributes: ['id', 'name', 'email'] },
        { model: QuotationItem, include: [Product] },
      ],
      order: [['created_at', 'DESC']],
    });
  }

  async getQuotationById(id: number) {
    const quotation = await Quotation.findByPk(id, {
      include: [
        { model: Customer, attributes: ['id', 'name', 'email', 'phone'] },
        { model: QuotationItem, include: [Product] },
      ],
    });

    if (!quotation) {
      throw new AppError(404, `Quotation with ID ${id} not found`);
    }
    return quotation;
  }

  async getQuotationByNumber(quotationNumber: string) {
    const quotation = await Quotation.findOne({
      where: { quotation_number: quotationNumber },
      include: [
        { model: Customer },
        { model: QuotationItem, include: [Product] },
      ],
    });

    if (!quotation) {
      throw new AppError(404, `Quotation with number ${quotationNumber} not found`);
    }

    return quotation;
  }

  async createQuotation(data: any) {
    const transaction = await sequelize.transaction();

    try {
      const quotationNumber = this.generateQuotationNumber();
      this.validateQuotationPayload(data, true);
      
      // Validate customer exists
      const customer = await Customer.findByPk(data.customer_id);
      if (!customer) {
        throw new AppError(404, `Customer with ID ${data.customer_id} not found`);
      }

      // Calculate validity date
      const valid_until = new Date();
      valid_until.setDate(valid_until.getDate() + (data.validity_days || 30));

      // Create quotation
      const quotation = await Quotation.create(
        {
          quotation_number: quotationNumber,
          customer_id: data.customer_id,
          status: 'draft',
          notes: data.notes,
          validity_days: data.validity_days || 30,
          valid_until,
          discount_percent: data.discount_percent || 0,
          tax_amount: data.tax_amount || 0,
        },
        { transaction }
      );

      // Create quotation items
      if (data.items && Array.isArray(data.items)) {
        for (const item of data.items) {
          const product = await Product.findByPk(item.product_id);
          if (!product) {
            throw new AppError(404, `Product with ID ${item.product_id} not found`);
          }

          const discountFactor = 1 - Number(item.discount_percent || 0) / 100;
          const unitPrice = Number(item.unit_price ?? product.sale_price);
          const line_total = Number((Number(item.quantity) * unitPrice * discountFactor).toFixed(2));

          await QuotationItem.create(
            {
              quotation_id: quotation.id,
              product_id: item.product_id,
              quantity: item.quantity,
              unit_price: unitPrice,
              line_total,
              discount_percent: item.discount_percent || 0,
              notes: item.notes,
            },
            { transaction }
          );
        }
      }

      // Calculate totals and update quotation
      await this.recalculateQuotationTotals(quotation.id, transaction);

      await transaction.commit();
      return this.getQuotationById(quotation.id);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async updateQuotation(id: number, data: any) {
    const quotation = await this.getQuotationById(id);
    this.validateQuotationPayload(data, false);
    
    // Prevent updating if not in draft status
    if (quotation.status !== 'draft' && data.status === undefined) {
      throw new AppError(409, 'Can only edit quotations in draft status');
    }

    const transaction = await sequelize.transaction();

    try {
      // Update quotation fields
      if (data.notes !== undefined) quotation.notes = data.notes;
      if (data.status !== undefined) quotation.status = data.status;
      if (data.discount_percent !== undefined) quotation.discount_percent = data.discount_percent;
      if (data.tax_amount !== undefined) quotation.tax_amount = data.tax_amount;
      if (data.validity_days !== undefined) {
        quotation.validity_days = data.validity_days;
        const validUntil = new Date();
        validUntil.setDate(validUntil.getDate() + Number(data.validity_days));
        quotation.valid_until = validUntil;
      }
      
      if (data.status === 'sent' && !quotation.sent_at) {
        quotation.sent_at = new Date();
      }
      if (data.status === 'accepted' && !quotation.accepted_at) {
        quotation.accepted_at = new Date();
      }

      // Update items if provided
      if (data.items && Array.isArray(data.items)) {
        await QuotationItem.destroy({ where: { quotation_id: id }, transaction });

        for (const item of data.items) {
          const product = await Product.findByPk(item.product_id);
          if (!product) {
            throw new AppError(404, `Product with ID ${item.product_id} not found`);
          }

          const discountFactor = 1 - Number(item.discount_percent || 0) / 100;
          const unitPrice = Number(item.unit_price ?? product.sale_price);
          const line_total = Number((Number(item.quantity) * unitPrice * discountFactor).toFixed(2));

          await QuotationItem.create(
            {
              quotation_id: id,
              product_id: item.product_id,
              quantity: item.quantity,
              unit_price: unitPrice,
              line_total,
              discount_percent: item.discount_percent || 0,
              notes: item.notes,
            },
            { transaction }
          );
        }
      }

      // Recalculate totals
      await this.recalculateQuotationTotals(id, transaction);

      await quotation.save({ transaction });
      await transaction.commit();

      return this.getQuotationById(id);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async deleteQuotation(id: number) {
    const quotation = await this.getQuotationById(id);
    
    if (quotation.status !== 'draft') {
      throw new AppError(409, 'Can only delete quotations in draft status');
    }

    await quotation.destroy();
    return { message: 'Quotation deleted successfully' };
  }

  async sendQuotation(id: number) {
    const quotation = await this.getQuotationById(id);

    if (quotation.status !== 'draft') {
      throw new AppError(409, 'Only draft quotations can be sent');
    }

    return this.updateQuotation(id, { status: 'sent' });
  }

  private async recalculateQuotationTotals(quotationId: number, transaction?: any) {
    const items = await QuotationItem.findAll({
      where: { quotation_id: quotationId },
      include: [Product],
      transaction,
    });

    let totals = {
      clp: 0,
      arg: 0,
      sale: 0,
    };

    for (const item of items) {
      const product = item.getDataValue('Product') as any;
      const quantity = Number(item.quantity || 0);
      const itemDiscount = 1 - Number(item.discount_percent || 0) / 100;
      const unitPrice = Number(item.unit_price || 0);

      if (product?.value_clp) totals.clp += Number(product.value_clp) * quantity * itemDiscount;
      if (product?.value_arg) totals.arg += Number(product.value_arg) * quantity * itemDiscount;
      totals.sale += unitPrice * quantity * itemDiscount;
    }

    const quotation = await Quotation.findByPk(quotationId, { transaction });
    if (quotation) {
      const discountPercent = Number(quotation.discount_percent || 0);
      const discountAmount = totals.sale * (discountPercent / 100);
      const taxAmount = Number(quotation.tax_amount || 0);
      const finalAmount = totals.sale - discountAmount + taxAmount;

      quotation.total_amount_clp = Number(totals.clp.toFixed(2)) || null;
      quotation.total_amount_arg = Number(totals.arg.toFixed(2)) || null;
      quotation.total_amount_sale = Number(totals.sale.toFixed(2)) || null;
      quotation.discount_amount = Number(discountAmount.toFixed(2)) || null;
      quotation.final_amount = Number(finalAmount.toFixed(2)) || null;
      await quotation.save({ transaction });
    }
  }

  private validateQuotationPayload(data: any, requireItems: boolean) {
    if (!data || typeof data !== 'object') {
      throw new AppError(400, 'Quotation payload is required');
    }

    if (requireItems && (!Array.isArray(data.items) || data.items.length === 0)) {
      throw new AppError(400, 'Quotation must include at least one item');
    }

    if (data.items && !Array.isArray(data.items)) {
      throw new AppError(400, 'items must be an array');
    }

    if (Array.isArray(data.items)) {
      data.items.forEach((item: any, index: number) => {
        if (!item.product_id) {
          throw new AppError(400, `items[${index}].product_id is required`);
        }

        if (!Number.isInteger(Number(item.quantity)) || Number(item.quantity) <= 0) {
          throw new AppError(400, `items[${index}].quantity must be a positive integer`);
        }

        if (item.unit_price !== undefined && Number(item.unit_price) < 0) {
          throw new AppError(400, `items[${index}].unit_price cannot be negative`);
        }

        if (item.discount_percent !== undefined && Number(item.discount_percent) < 0) {
          throw new AppError(400, `items[${index}].discount_percent cannot be negative`);
        }
      });
    }

    if (data.discount_percent !== undefined && Number(data.discount_percent) < 0) {
      throw new AppError(400, 'discount_percent cannot be negative');
    }

    if (data.tax_amount !== undefined && Number(data.tax_amount) < 0) {
      throw new AppError(400, 'tax_amount cannot be negative');
    }

    if (data.validity_days !== undefined && (!Number.isInteger(Number(data.validity_days)) || Number(data.validity_days) <= 0)) {
      throw new AppError(400, 'validity_days must be a positive integer');
    }
  }
}

export default new QuotationService();
