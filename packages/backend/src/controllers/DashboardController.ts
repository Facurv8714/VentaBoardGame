import { Request, Response, NextFunction } from 'express';
import SalesService from '../services/SalesService.js';
import { parseOptionalDateQuery } from '../utils/request.js';

export class DashboardController {
  async getStats(req: Request, res: Response, next: NextFunction) {
    try {
      const { dateFrom, dateTo } = req.query;
      const stats = await SalesService.getSalesStatistics({
        dateFrom: parseOptionalDateQuery(dateFrom, 'dateFrom'),
        dateTo: parseOptionalDateQuery(dateTo, 'dateTo'),
      });
      res.json({ success: true, data: stats });
    } catch (error) {
      next(error);
    }
  }

  async getRevenueTrend(req: Request, res: Response, next: NextFunction) {
    try {
      const { dateFrom, dateTo } = req.query;
      const data = await SalesService.getRevenueTrend({
        dateFrom: parseOptionalDateQuery(dateFrom, 'dateFrom'),
        dateTo: parseOptionalDateQuery(dateTo, 'dateTo'),
      });
      res.json({
        success: true,
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  async getSalesByChannel(req: Request, res: Response, next: NextFunction) {
    try {
      const { dateFrom, dateTo } = req.query;
      const data = await SalesService.getSalesByChannel({
        dateFrom: parseOptionalDateQuery(dateFrom, 'dateFrom'),
        dateTo: parseOptionalDateQuery(dateTo, 'dateTo'),
      });
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }
}

export default new DashboardController();
