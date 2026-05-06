import Product from '../models/Product.js';
import AppSettings from '../models/AppSettings.js';
import { Op } from 'sequelize';
import { AppError } from '../middleware/errorHandler.js';

export class ProductService {
  async getAllProducts(filters?: { search?: string }) {
    const where: any = {};

    if (filters?.search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${filters.search}%` } },
        { observation: { [Op.iLike]: `%${filters.search}%` } },
      ];
    }

    return Product.findAll({ where, order: [['name', 'ASC']] });
  }

  async getProductById(id: number) {
    const product = await Product.findByPk(id);
    if (!product) {
      throw new AppError(404, `Product with ID ${id} not found`);
    }
    return product;
  }

  async createProduct(data: any) {
    this.validateProductPayload(data, true);
    await this.ensureUniqueName(data.name);

    const pricing = await this.buildCalculatedFields(data);

    return Product.create({
      name: String(data.name).trim(),
      value_clp: pricing.value_clp,
      value_arg: pricing.value_arg,
      sale_price: pricing.sale_price,
      profit: pricing.profit,
      observation: data.observation?.trim() || null,
    });
  }

  async updateProduct(id: number, data: any) {
    const product = await this.getProductById(id);
    this.validateProductPayload(data, false);

    if (data.name) {
      await this.ensureUniqueName(data.name, id);
    }

    const nextName = data.name !== undefined ? String(data.name).trim() : product.name;
    const nextObservation = data.observation !== undefined ? data.observation?.trim() || null : product.observation;
    const nextValueClp = data.value_clp !== undefined ? Number(data.value_clp) : Number(product.value_clp);
    const nextSalePrice = data.sale_price !== undefined ? Number(data.sale_price) : Number(product.sale_price);
    const pricing = await this.buildCalculatedFields({
      value_clp: nextValueClp,
      sale_price: nextSalePrice,
    });

    return product.update({
      name: nextName,
      value_clp: pricing.value_clp,
      value_arg: pricing.value_arg,
      sale_price: pricing.sale_price,
      profit: pricing.profit,
      observation: nextObservation,
    });
  }

  async deleteProduct(id: number) {
    const product = await this.getProductById(id);
    await product.destroy();
    return { message: 'Product deleted successfully' };
  }

  async getActiveProducts() {
    return Product.findAll({ order: [['name', 'ASC']] });
  }

  async recalculateAllProducts() {
    const rates = await this.getExchangeRatesOrThrow();
    const products = await Product.findAll();

    await Promise.all(
      products.map((product) => {
        const pricing = this.calculateDerivedValues(Number(product.value_clp), Number(product.sale_price), rates);

        return product.update({
          value_arg: pricing.value_arg,
          profit: pricing.profit,
        });
      })
    );
  }

  private validateProductPayload(data: any, requireCoreFields: boolean) {
    if (!data || typeof data !== 'object') {
      throw new AppError(400, 'Product payload is required');
    }

    if (requireCoreFields) {
      if (!data.name) {
        throw new AppError(400, 'name is required');
      }

      if (data.value_clp === undefined) {
        throw new AppError(400, 'value_clp is required');
      }

      if (data.sale_price === undefined) {
        throw new AppError(400, 'sale_price is required');
      }
    }

    if (data.name !== undefined && !String(data.name).trim()) {
      throw new AppError(400, 'name cannot be empty');
    }

    if (data.value_clp !== undefined && (!Number.isFinite(Number(data.value_clp)) || Number(data.value_clp) < 0)) {
      throw new AppError(400, 'value_clp must be a non-negative number');
    }

    if (data.sale_price !== undefined && (!Number.isFinite(Number(data.sale_price)) || Number(data.sale_price) < 0)) {
      throw new AppError(400, 'sale_price must be a non-negative number');
    }
  }

  private normalizeName(name: string) {
    return name.trim().toLowerCase();
  }

  private async ensureUniqueName(name: string, excludeId?: number) {
    const normalized = this.normalizeName(name);

    const where: any = {
      name: {
        [Op.iLike]: normalized,
      },
    };

    if (excludeId) {
      where.id = { [Op.ne]: excludeId };
    }

    const existing = await Product.findOne({ where });

    if (existing) {
      throw new AppError(409, `El juego "${name}" ya existe`);
    }
  }

  private async buildCalculatedFields(data: { value_clp: number; sale_price: number }) {
    const rates = await this.getExchangeRatesOrThrow();

    return {
      value_clp: Number(Number(data.value_clp).toFixed(2)),
      sale_price: Number(Number(data.sale_price).toFixed(2)),
      ...this.calculateDerivedValues(Number(data.value_clp), Number(data.sale_price), rates),
    };
  }

  private calculateDerivedValues(valueClp: number, salePrice: number, rates: { dollar_clp: number; dollar_arg: number }) {
    const valueArg = (valueClp / rates.dollar_clp) * rates.dollar_arg;
    const profit = salePrice - valueArg;

    return {
      value_arg: Number(valueArg.toFixed(2)),
      profit: Number(profit.toFixed(2)),
    };
  }

  private async getExchangeRatesOrThrow() {
    const settings = await AppSettings.findByPk(1);
    const dollarClp = Number(settings?.dollar_clp);
    const dollarArg = Number(settings?.dollar_arg);

    if (!settings || !Number.isFinite(dollarClp) || dollarClp <= 0 || !Number.isFinite(dollarArg) || dollarArg <= 0) {
      throw new AppError(409, 'Configure dollar_clp and dollar_arg before saving products');
    }

    return {
      dollar_clp: dollarClp,
      dollar_arg: dollarArg,
    };
  }
}

export default new ProductService();
