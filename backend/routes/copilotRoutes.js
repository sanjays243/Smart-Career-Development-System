import express from 'express';
import { chatCareerCopilot, getAiEngineStatus } from '../services/aiService.js';

const router = express.Router();

router.get('/status', (req, res) => {
  return res.json({ success: true, ...getAiEngineStatus() });
});

router.post('/chat', async (req, res) => {
  try {
    const { message, pageContext, history } = req.body;
    const result = await chatCareerCopilot(message, pageContext || 'general', history || []);
    return res.json({ success: true, ...result });
  } catch (err) {
    console.error('Copilot Chat Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to process AI Copilot message.' });
  }
});

export default router;
