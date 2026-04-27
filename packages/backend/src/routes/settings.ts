import express from 'express';
import AppSettingsController from '../controllers/AppSettingsController.js';

const router = express.Router();

router.get('/exchange-rates', AppSettingsController.getExchangeRates);
router.put('/exchange-rates', AppSettingsController.updateExchangeRates);

export default router;
