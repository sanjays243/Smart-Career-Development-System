import express from 'express';
import {
  getTemplates,
  generatePitch,
  savePitch,
  getSavedPitches
} from '../controllers/selfIntroController.js';
import { optionalToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/templates', getTemplates);
router.post('/generate', generatePitch);
router.post('/save', optionalToken, savePitch);
router.get('/saved', optionalToken, getSavedPitches);

export default router;
