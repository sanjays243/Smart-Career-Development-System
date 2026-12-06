import express from 'express';
import {
  getDashboardSummary,
  getJobs,
  createJob,
  updateJobStatus,
  deleteJob
} from '../controllers/dashboardController.js';
import { optionalToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/summary', optionalToken, getDashboardSummary);
router.get('/jobs', optionalToken, getJobs);
router.post('/jobs', optionalToken, createJob);
router.patch('/jobs/:id', optionalToken, updateJobStatus);
router.delete('/jobs/:id', optionalToken, deleteJob);

export default router;
