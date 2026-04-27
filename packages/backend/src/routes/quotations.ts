import express from 'express';
import QuotationController from '../controllers/QuotationController.js';

const router = express.Router();

// GET all quotations
router.get('/', QuotationController.getAll);

// GET quotation by number
router.get('/number/:number', QuotationController.getByNumber);

// POST send quotation
router.post('/:id/send', QuotationController.send);

// GET quotation by ID
router.get('/:id', QuotationController.getById);

// POST create new quotation
router.post('/', QuotationController.create);

// PUT update quotation
router.put('/:id', QuotationController.update);

// DELETE quotation
router.delete('/:id', QuotationController.delete);

export default router;
