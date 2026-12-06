import express from 'express';
import {
  savePortfolio,
  getMyPortfolio,
  getPublicPortfolio,
  syncGitHub,
  submitContactMessage,
  getRecruiterMessages,
  markMessageRead,
  deleteRecruiterMessage
} from '../controllers/portfolioController.js';
import { optionalToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/save', optionalToken, savePortfolio);
router.get('/me', optionalToken, getMyPortfolio);
router.get('/public/:username', getPublicPortfolio);
router.get('/sync-github/:githubUsername', syncGitHub);
router.post('/contact/:username', submitContactMessage);
router.get('/messages', optionalToken, getRecruiterMessages);
router.patch('/messages/:id/read', optionalToken, markMessageRead);
router.delete('/messages/:id', optionalToken, deleteRecruiterMessage);

export default router;
