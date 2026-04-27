import express from 'express';
import ProductController from '../controllers/ProductController.js';

const router = express.Router();

// GET all products with filters
router.get('/', ProductController.getAll);

// GET product by ID
router.get('/:id', ProductController.getById);

// POST create new product
router.post('/', ProductController.create);

// PUT update product
router.put('/:id', ProductController.update);

// DELETE product
router.delete('/:id', ProductController.delete);

export default router;
