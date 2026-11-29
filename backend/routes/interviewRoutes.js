import express from 'express';
import {
  getQuestions,
  evaluateStep,
  evaluateInterview,
  getInterviewHistory
} from '../controllers/interviewController.js';
import { optionalToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/questions', getQuestions);
router.post('/evaluate-step', optionalToken, evaluateStep);
router.post('/evaluate', optionalToken, evaluateInterview);
router.get('/history', optionalToken, getInterviewHistory);

export default router;
