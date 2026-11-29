import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

import { initDB } from './backend/config/db.js';
import authRoutes from './backend/routes/authRoutes.js';
import atsRoutes from './backend/routes/atsRoutes.js';
import resumeRoutes from './backend/routes/resumeRoutes.js';
import interviewRoutes from './backend/routes/interviewRoutes.js';
import portfolioRoutes from './backend/routes/portfolioRoutes.js';
import selfIntroRoutes from './backend/routes/selfIntroRoutes.js';
import roadmapRoutes from './backend/routes/roadmapRoutes.js';
import outreachRoutes from './backend/routes/outreachRoutes.js';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Middlewares
app.use(cors());
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Real-time Request Logger Middleware
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    const statusIcon = res.statusCode >= 400 ? '❌' : res.statusCode >= 300 ? '↩️' : '✅';
    console.log(`📡 [${new Date().toLocaleTimeString()}] ${statusIcon} ${req.method} ${req.originalUrl} -> ${res.statusCode} (${duration}ms)`);
  });
  next();
});

// Connect & setup database tables
initDB();

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/ats', atsRoutes);
app.use('/api/resumes', resumeRoutes);
app.use('/api/interview', interviewRoutes);
app.use('/api/portfolio', portfolioRoutes);
app.use('/api/self-intro', selfIntroRoutes);
app.use('/api/roadmap', roadmapRoutes);
app.use('/api/outreach', outreachRoutes);

// Legacy backward-compatibility routes for existing frontend auth
import { login, register } from './backend/controllers/authController.js';
app.post('/login', login);
app.post('/register', register);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date(),
    service: 'Smart Career Backend API (Advanced AI Edition)',
    database: 'Ready (MySQL / In-Memory resilient mode)',
    endpoints: [
      '/api/ats/analyze',
      '/api/ats/enhance-bullet',
      '/api/interview/questions',
      '/api/interview/evaluate',
      '/api/interview/evaluate-step',
      '/api/portfolio/save',
      '/api/portfolio/sync-github/:username',
      '/api/roadmap/generate',
      '/api/roadmap/presets',
      '/api/outreach/generate'
    ]
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🚀 Smart Career Server running on http://localhost:${PORT}`);
  console.log(`📡 API Endpoints live under http://localhost:${PORT}/api/`);
  console.log(`🩺 Health check URL: http://localhost:${PORT}/api/health`);
  console.log(`====================================================`);
});
