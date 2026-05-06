import express from 'express';
import CustomerController from '../controllers/CustomerController.js';

const router = express.Router();

// GET all customers with filters
router.get('/', CustomerController.getAll);

// GET customer by ID
router.get('/:id', CustomerController.getById);

// POST create new customer
router.post('/', CustomerController.create);

// PUT update customer
router.put('/:id', CustomerController.update);

// DELETE customer
router.delete('/:id', CustomerController.delete);

export default router;
