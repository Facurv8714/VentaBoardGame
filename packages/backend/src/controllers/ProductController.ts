import { Request, Response, NextFunction } from 'express';
import ProductService from '../services/ProductService.js';
import {
  parseIdParam,
  parseOptionalStringQuery,
} from '../utils/request.js';

export class ProductController {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const { search } = req.query;
      const products = await ProductService.getAllProducts({
        search: parseOptionalStringQuery(search, 'search'),
      });
      res.json({ success: true, data: products });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const productId = parseIdParam(req.params.id);
      const product = await ProductService.getProductById(productId);
      res.json({ success: true, data: product });
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const product = await ProductService.createProduct(req.body);
      res.status(201).json({ success: true, data: product });
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const productId = parseIdParam(req.params.id);
      const product = await ProductService.updateProduct(productId, req.body);
      res.json({ success: true, data: product });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const productId = parseIdParam(req.params.id);
      await ProductService.deleteProduct(productId);
      res.json({ success: true, message: 'Product deleted successfully' });
    } catch (error) {
      next(error);
    }
  }
}

export default new ProductController();
