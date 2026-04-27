import { Request, Response, NextFunction } from 'express';
import AppSettingsService from '../services/AppSettingsService.js';

export class AppSettingsController {
  async getExchangeRates(req: Request, res: Response, next: NextFunction) {
    try {
      const settings = await AppSettingsService.getSettings();
      res.json({ success: true, data: settings });
    } catch (error) {
      next(error);
    }
  }

  async updateExchangeRates(req: Request, res: Response, next: NextFunction) {
    try {
      const settings = await AppSettingsService.updateExchangeRates(req.body);
      res.json({ success: true, data: settings });
    } catch (error) {
      next(error);
    }
  }
}

export default new AppSettingsController();
