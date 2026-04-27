import AppSettings from '../models/AppSettings.js';
import ProductService from './ProductService.js';
import { AppError } from '../middleware/errorHandler.js';

export class AppSettingsService {
  async getSettings() {
    const [settings] = await AppSettings.findOrCreate({
      where: { id: 1 },
      defaults: {
        id: 1,
        dollar_clp: null,
        dollar_arg: null,
      },
    });

    return settings;
  }

  async updateExchangeRates(data: any) {
    if (!data || typeof data !== 'object') {
      throw new AppError(400, 'Exchange rate payload is required');
    }

    if (data.dollar_clp === undefined || data.dollar_arg === undefined) {
      throw new AppError(400, 'dollar_clp and dollar_arg are required');
    }

    const dollarClp = Number(data.dollar_clp);
    const dollarArg = Number(data.dollar_arg);

    if (!Number.isFinite(dollarClp) || dollarClp <= 0) {
      throw new AppError(400, 'dollar_clp must be a positive number');
    }

    if (!Number.isFinite(dollarArg) || dollarArg <= 0) {
      throw new AppError(400, 'dollar_arg must be a positive number');
    }

    const settings = await this.getSettings();
    await settings.update({
      dollar_clp: Number(dollarClp.toFixed(2)),
      dollar_arg: Number(dollarArg.toFixed(2)),
    });

    await ProductService.recalculateAllProducts();

    return this.getSettings();
  }
}

export default new AppSettingsService();
