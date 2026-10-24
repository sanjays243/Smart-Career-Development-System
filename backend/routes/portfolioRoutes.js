import express from 'express';
import {
  savePortfolio,
  getMyPortfolio,
  getPublicPortfolio
} from '../controllers/portfolioController.js';
import { optionalToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/save', optionalToken, savePortfolio);
router.get('/me', optionalToken, getMyPortfolio);
router.get('/public/:username', getPublicPortfolio);

export default router;
