import { Request, Response, NextFunction } from 'express';
import CustomerService from '../services/CustomerService.js';
import {
  parseIdParam,
  parseOptionalBooleanQuery,
  parseOptionalStringQuery,
} from '../utils/request.js';

export class CustomerController {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const { active, country, search } = req.query;
      const customers = await CustomerService.getAllCustomers({
        active: parseOptionalBooleanQuery(active, 'active'),
        country: parseOptionalStringQuery(country, 'country'),
        search: parseOptionalStringQuery(search, 'search'),
      });
      res.json({ success: true, data: customers });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const customerId = parseIdParam(req.params.id);
      const customer = await CustomerService.getCustomerById(customerId);
      res.json({ success: true, data: customer });
    } catch (error) {
      next(error);
    }
  }

  async getQuotations(req: Request, res: Response, next: NextFunction) {
    try {
      const customerId = parseIdParam(req.params.id);
      const quotations = await CustomerService.getCustomerQuotations(customerId);
      res.json({ success: true, data: quotations });
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const customer = await CustomerService.createCustomer(req.body);
      res.status(201).json({ success: true, data: customer });
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const customerId = parseIdParam(req.params.id);
      const customer = await CustomerService.updateCustomer(customerId, req.body);
      res.json({ success: true, data: customer });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const customerId = parseIdParam(req.params.id);
      await CustomerService.deleteCustomer(customerId);
      res.json({ success: true, message: 'Customer deleted successfully' });
    } catch (error) {
      next(error);
    }
  }
}

export default new CustomerController();
