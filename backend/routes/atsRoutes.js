import express from 'express';
import { analyzeResume, getScanHistory, enhanceBullet } from '../controllers/atsController.js';
import { uploadResume } from '../middleware/upload.js';
import { optionalToken } from '../middleware/auth.js';

const router = express.Router();

// Analyze resume accepts file upload ("resumeFile") or JSON ("resumeText")
router.post('/analyze', optionalToken, uploadResume.single('resumeFile'), analyzeResume);
router.post('/enhance-bullet', optionalToken, enhanceBullet);
router.get('/history', optionalToken, getScanHistory);

export default router;
