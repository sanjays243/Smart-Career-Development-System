import express from 'express';
import { createOutreach } from '../controllers/outreachController.js';
import { optionalToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/generate', optionalToken, createOutreach);

export default router;
