import express from 'express';
import {
  savePortfolio,
  getMyPortfolio,
  getPublicPortfolio,
  syncGitHub,
  submitContactMessage
} from '../controllers/portfolioController.js';
import { optionalToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/save', optionalToken, savePortfolio);
router.get('/me', optionalToken, getMyPortfolio);
router.get('/public/:username', getPublicPortfolio);
router.get('/sync-github/:githubUsername', syncGitHub);
router.post('/contact/:username', submitContactMessage);

export default router;
