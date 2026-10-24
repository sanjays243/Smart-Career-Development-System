import express from 'express';
import {
  saveResume,
  getMyResumes,
  getResumeById,
  updateResume,
  deleteResume
} from '../controllers/resumeController.js';
import { optionalToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/', optionalToken, saveResume);
router.get('/', optionalToken, getMyResumes);
router.get('/:id', optionalToken, getResumeById);
router.put('/:id', optionalToken, updateResume);
router.delete('/:id', optionalToken, deleteResume);

export default router;
