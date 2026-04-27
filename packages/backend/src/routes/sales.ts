import express from 'express';
import SalesController from '../controllers/SalesController.js';

const router = express.Router();

// GET all sales with filters
router.get('/', SalesController.getAll);

// GET sales by channel
router.get('/analytics/by-channel', SalesController.getByChannel);

// GET sales statistics
router.get('/analytics/stats', SalesController.getStatistics);

// GET sale by ID
router.get('/:id', SalesController.getById);

// POST create new sale
router.post('/', SalesController.create);

// PUT update sale
router.put('/:id', SalesController.update);

// DELETE sale
router.delete('/:id', SalesController.delete);

export default router;
