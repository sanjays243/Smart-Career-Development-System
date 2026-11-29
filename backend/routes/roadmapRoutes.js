import express from 'express';
import { getPresets, generateRoadmap } from '../controllers/roadmapController.js';
import { optionalToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/presets', getPresets);
router.post('/generate', optionalToken, generateRoadmap);

export default router;
