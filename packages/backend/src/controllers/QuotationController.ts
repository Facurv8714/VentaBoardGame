import { Request, Response, NextFunction } from 'express';
import QuotationService from '../services/QuotationService.js';
import {
  parseIdParam,
  parseOptionalIntegerQuery,
  parseOptionalStringQuery,
} from '../utils/request.js';

export class QuotationController {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const { status, customerId } = req.query;
      const quotations = await QuotationService.getAllQuotations({
        status: parseOptionalStringQuery(status, 'status'),
        customerId: parseOptionalIntegerQuery(customerId, 'customerId'),
      });
      res.json({ success: true, data: quotations });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const quotationId = parseIdParam(req.params.id);
      const quotation = await QuotationService.getQuotationById(quotationId);
      res.json({ success: true, data: quotation });
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const quotation = await QuotationService.createQuotation(req.body);
      res.status(201).json({ success: true, data: quotation });
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const quotationId = parseIdParam(req.params.id);
      const quotation = await QuotationService.updateQuotation(quotationId, req.body);
      res.json({ success: true, data: quotation });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const quotationId = parseIdParam(req.params.id);
      await QuotationService.deleteQuotation(quotationId);
      res.json({ success: true, message: 'Quotation deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  async getByNumber(req: Request, res: Response, next: NextFunction) {
    try {
      const { number } = req.params;
      const quotation = await QuotationService.getQuotationByNumber(number);
      res.json({ success: true, data: quotation });
    } catch (error) {
      next(error);
    }
  }

  async send(req: Request, res: Response, next: NextFunction) {
    try {
      const quotationId = parseIdParam(req.params.id);
      const quotation = await QuotationService.sendQuotation(quotationId);
      res.json({ success: true, data: quotation });
    } catch (error) {
      next(error);
    }
  }
}

export default new QuotationController();
