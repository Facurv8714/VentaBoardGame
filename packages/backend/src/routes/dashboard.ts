import express from 'express';
import DashboardController from '../controllers/DashboardController.js';

const router = express.Router();

// GET dashboard stats
router.get('/stats', DashboardController.getStats);

// GET revenue trend
router.get('/revenue-trend', DashboardController.getRevenueTrend);

// GET sales by channel
router.get('/sales-by-channel', DashboardController.getSalesByChannel);

export default router;
