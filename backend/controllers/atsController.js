import { PDFParse } from 'pdf-parse';
import { getDB, memoryStore } from '../config/db.js';
import { deepAnalyzeAts, enhanceResumeBullet } from '../services/aiService.js';

export const analyzeResume = async (req, res) => {
  try {
    let resumeText = '';
    const jobDesc = req.body.jobDescription || '';
    const targetRole = req.body.targetRole || 'Software Engineer';

    // 1. Extract text from uploaded file or text input
    if (req.file) {
      if (req.file.mimetype === 'application/pdf' || req.file.originalname.endsWith('.pdf')) {
        try {
          const parser = new PDFParse({ data: req.file.buffer });
          const parsed = await parser.getText();
          resumeText = parsed.text;
          await parser.destroy();
        } catch (pdfErr) {
          console.warn('PDF parse fallback:', pdfErr.message);
          resumeText = req.file.buffer.toString('utf-8');
        }
      } else {
        resumeText = req.file.buffer.toString('utf-8');
      }
    } else if (req.body.resumeText) {
      resumeText = req.body.resumeText;
    }

    if (!resumeText || resumeText.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No resume content found. Please upload a PDF or paste your resume text.'
      });
    }

    // 2. Perform deep multi-dimensional ATS evaluation
    const analysis = await deepAnalyzeAts(resumeText, jobDesc, targetRole);
    const wordCount = resumeText.trim().split(/\s+/).length;

    // 3. Prepare structured feedback for the client
    const feedback = {
      level: analysis.score >= 80 ? 'Excellent' : analysis.score >= 60 ? 'Good' : 'Needs Improvement',
      color: analysis.score >= 80 ? '#10b981' : analysis.score >= 60 ? '#f59e0b' : '#ef4444',
      text: analysis.score >= 80 
        ? 'High ATS compatibility! Strong keyword match, high density of action verbs, and clear structure.'
        : analysis.score >= 60
        ? 'Moderate ATS pass rate. Needs more quantifiable metrics (STAR method) and target job keywords.'
        : 'Low ATS score. Missing crucial technical keywords, metric-driven achievements, or standard ATS sections.',
      breakdown: analysis.breakdown,
      matchedKeywords: analysis.matchedKeywords,
      missingKeywords: analysis.missingKeywords,
      metricsDetectedCount: analysis.metricsDetectedCount,
      actionVerbsDetected: analysis.actionVerbsDetected,
      strengths: analysis.strengths,
      improvements: analysis.improvements,
      tips: analysis.actionableTips
    };

    // 4. Save to DB or in-memory
    const userId = req.user?.id || null;
    const { pool, isConnected } = getDB();

    if (isConnected && pool) {
      try {
        await pool.query(
          'INSERT INTO ats_scans (user_id, score, target_role, feedback_level, missing_keywords, matched_keywords, tips) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [
            userId,
            analysis.score,
            targetRole,
            feedback.level,
            JSON.stringify(feedback.missingKeywords),
            JSON.stringify(feedback.matchedKeywords),
            feedback.tips.join(' | ')
          ]
        );
      } catch (dbErr) {
        console.warn('DB ATS Scan Insert Warning:', dbErr.message);
      }
    } else {
      memoryStore.ats_scans.push({
        id: memoryStore.ats_scans.length + 1,
        user_id: userId,
        score: analysis.score,
        target_role: targetRole,
        feedback,
        created_at: new Date()
      });
    }

    return res.json({
      success: true,
      score: analysis.score,
      wordCount,
      feedback
    });
  } catch (err) {
    console.error('ATS Analysis Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to process resume analysis.' });
  }
};

/**
 * AI-powered Bullet Point Rewriter endpoint
 */
export const enhanceBullet = async (req, res) => {
  try {
    const { bullet, targetRole } = req.body;
    if (!bullet) {
      return res.status(400).json({ success: false, message: 'Bullet text is required.' });
    }

    const result = await enhanceResumeBullet(bullet, targetRole || 'Software Engineer');
    return res.json({ success: true, ...result });
  } catch (err) {
    console.error('Enhance Bullet Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to enhance bullet point.' });
  }
};

export const getScanHistory = async (req, res) => {
  try {
    const userId = req.user?.id || null;
    const { pool, isConnected } = getDB();
    if (isConnected && pool) {
      const [rows] = userId
        ? await pool.query('SELECT * FROM ats_scans WHERE user_id = ? ORDER BY created_at DESC LIMIT 12', [userId])
        : await pool.query('SELECT * FROM ats_scans WHERE user_id IS NULL ORDER BY created_at DESC LIMIT 12');
      return res.json({ success: true, history: rows });
    } else {
      const list = memoryStore.ats_scans
        .filter(s => (userId ? s.user_id === userId : !s.user_id))
        .slice(-12)
        .reverse();
      return res.json({ success: true, history: list });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch scan history.' });
  }
};
