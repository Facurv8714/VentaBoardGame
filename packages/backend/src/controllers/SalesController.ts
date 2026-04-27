import { Request, Response, NextFunction } from 'express';
import SalesService from '../services/SalesService.js';
import {
  parseIdParam,
  parseOptionalDateQuery,
  parseOptionalIntegerQuery,
  parseOptionalStringQuery,
} from '../utils/request.js';

export class SalesController {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const { status, channel, customerId, dateFrom, dateTo } = req.query;
      const sales = await SalesService.getAllSales({
        status: parseOptionalStringQuery(status, 'status'),
        channel: parseOptionalStringQuery(channel, 'channel'),
        customerId: parseOptionalIntegerQuery(customerId, 'customerId'),
        dateFrom: parseOptionalDateQuery(dateFrom, 'dateFrom'),
        dateTo: parseOptionalDateQuery(dateTo, 'dateTo'),
      });
      res.json({ success: true, data: sales });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const saleId = parseIdParam(req.params.id);
      const sale = await SalesService.getSaleById(saleId);
      res.json({ success: true, data: sale });
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const sale = await SalesService.createSale(req.body);
      res.status(201).json({ success: true, data: sale });
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const saleId = parseIdParam(req.params.id);
      const sale = await SalesService.updateSale(saleId, req.body);
      res.json({ success: true, data: sale });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const saleId = parseIdParam(req.params.id);
      await SalesService.deleteSale(saleId);
      res.json({ success: true, message: 'Sale deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  async getStatistics(req: Request, res: Response, next: NextFunction) {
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

  async getByChannel(req: Request, res: Response, next: NextFunction) {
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

export default new SalesController();
