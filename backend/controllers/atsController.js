import { PDFParse } from 'pdf-parse';
import { getDB, memoryStore } from '../config/db.js';

// Common technical and professional skill keywords for ATS matching
const COMMON_SKILLS = [
  'react', 'node.js', 'nodejs', 'express', 'javascript', 'typescript', 'python', 'java', 'c++', 
  'html', 'css', 'tailwind', 'bootstrap', 'sql', 'mysql', 'postgresql', 'mongodb', 'redis', 
  'git', 'github', 'docker', 'kubernetes', 'aws', 'azure', 'ci/cd', 'rest api', 'graphql',
  'agile', 'scrum', 'unit testing', 'jest', 'communication', 'problem solving', 'leadership'
];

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

    const lowerResume = resumeText.toLowerCase();
    const lowerJobDesc = jobDesc.toLowerCase();

    // 2. Keyword Analysis
    // Find expected keywords: from job description or common skill library
    let expectedKeywords = COMMON_SKILLS.filter(skill => lowerJobDesc.includes(skill));
    if (expectedKeywords.length < 5) {
      // Default to general tech stack if job description is sparse
      expectedKeywords = ['react', 'node.js', 'javascript', 'sql', 'git', 'rest api', 'problem solving', 'agile'];
    }

    const matchedKeywords = [];
    const missingKeywords = [];

    expectedKeywords.forEach(keyword => {
      // Check variations (e.g. node.js vs nodejs)
      const alt = keyword.replace('.', '').replace('/', '');
      if (lowerResume.includes(keyword) || lowerResume.includes(alt)) {
        matchedKeywords.push(keyword.toUpperCase());
      } else {
        missingKeywords.push(keyword.toUpperCase());
      }
    });

    // 3. Section Completeness Check
    const essentialSections = [
      { name: 'Professional Summary', patterns: ['summary', 'objective', 'profile', 'about me'] },
      { name: 'Work Experience', patterns: ['experience', 'employment', 'work history', 'internship'] },
      { name: 'Education', patterns: ['education', 'university', 'college', 'degree', 'bachelor', 'master'] },
      { name: 'Technical Skills', patterns: ['skills', 'technologies', 'proficiencies', 'stack'] },
      { name: 'Projects', patterns: ['projects', 'personal projects', 'portfolio'] },
      { name: 'Certifications', patterns: ['certifications', 'certificates', 'licenses', 'courses'] }
    ];

    const presentSections = [];
    const missingSections = [];

    essentialSections.forEach(sec => {
      const found = sec.patterns.some(p => lowerResume.includes(p));
      if (found) {
        presentSections.push(sec.name);
      } else {
        missingSections.push(sec.name);
      }
    });

    // 4. Calculate Weighted ATS Score
    const keywordMatchRate = expectedKeywords.length > 0 ? (matchedKeywords.length / expectedKeywords.length) : 0.8;
    const sectionRate = presentSections.length / essentialSections.length;
    
    // Word count & formatting score
    const wordCount = resumeText.trim().split(/\s+/).length;
    let formatScore = 0.85;
    if (wordCount < 150) formatScore = 0.5;
    else if (wordCount > 1000) formatScore = 0.75;
    else formatScore = 0.95;

    // Combined score out of 100
    let totalScore = Math.round((keywordMatchRate * 50) + (sectionRate * 35) + (formatScore * 15));
    totalScore = Math.min(100, Math.max(35, totalScore));

    // Feedback generation
    let feedback = {};
    if (totalScore >= 85) {
      feedback = {
        level: 'Excellent',
        color: '#10b981',
        text: 'Your resume performs exceptionally well! It includes essential headings, readable formatting, and high keyword overlap.',
        missingSections,
        missingKeywords: missingKeywords.slice(0, 5),
        matchedKeywords,
        tips: 'Ensure your accomplishment statements use strong action verbs and measurable metrics (e.g. "Increased speed by 30%").'
      };
    } else if (totalScore >= 70) {
      feedback = {
        level: 'Good',
        color: '#f59e0b',
        text: 'Your resume is fairly ATS-friendly, but requires optimization to pass through strict enterprise applicant filters.',
        missingSections,
        missingKeywords: missingKeywords.slice(0, 5),
        matchedKeywords,
        tips: 'Integrate missing job-related skills naturally into your project bullet points and experience summaries.'
      };
    } else {
      feedback = {
        level: 'Needs Improvement',
        color: '#ef4444',
        text: 'Your resume lacks critical keywords and formatting elements required by modern ATS scanners.',
        missingSections,
        missingKeywords: missingKeywords.slice(0, 6),
        matchedKeywords,
        tips: 'Use standard section headings (Education, Experience, Skills) and avoid tables, columns, or graphic icons.'
      };
    }

    // 5. Persist to DB if connected
    const userId = req.user?.id || null;
    const { pool, isConnected } = getDB();

    if (isConnected && pool) {
      await pool.query(
        'INSERT INTO ats_scans (user_id, score, target_role, feedback_level, missing_keywords, matched_keywords, tips) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [
          userId,
          totalScore,
          targetRole,
          feedback.level,
          JSON.stringify(feedback.missingKeywords),
          JSON.stringify(matchedKeywords),
          feedback.tips
        ]
      );
    } else {
      memoryStore.ats_scans.push({
        id: memoryStore.ats_scans.length + 1,
        user_id: userId,
        score: totalScore,
        target_role: targetRole,
        feedback,
        created_at: new Date()
      });
    }

    return res.json({
      success: true,
      score: totalScore,
      wordCount,
      feedback
    });
  } catch (err) {
    console.error('ATS Analysis Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to process resume analysis.' });
  }
};

export const getScanHistory = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Authentication required for history.' });
    }

    const { pool, isConnected } = getDB();
    if (isConnected && pool) {
      const [rows] = await pool.query(
        'SELECT * FROM ats_scans WHERE user_id = ? ORDER BY created_at DESC LIMIT 10',
        [userId]
      );
      return res.json({ success: true, history: rows });
    } else {
      const list = memoryStore.ats_scans.filter(s => s.user_id === userId);
      return res.json({ success: true, history: list });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch scan history.' });
  }
};
