import { getDB, memoryStore } from '../config/db.js';
import { evaluateAnswerAndFollowUp } from '../services/aiService.js';

const COMPREHENSIVE_QUESTIONS = {
  frontend: [
    {
      id: 1,
      q: "Explain Virtual DOM in React and how it improves rendering performance.",
      keywords: ["reconciliation", "diffing", "batch", "real dom", "tree", "fiber", "state"],
      hint: "Focus on reconciliation, diffing algorithm, and batching DOM updates."
    },
    {
      id: 2,
      q: "What is the difference between CSS Flexbox and CSS Grid? When would you use each?",
      keywords: ["1d", "2d", "dimension", "row", "column", "layout", "flex", "grid"],
      hint: "Flexbox is 1-dimensional (row OR column), Grid is 2-dimensional (rows AND columns)."
    },
    {
      id: 3,
      q: "How do JavaScript Promises and async/await work under the hood?",
      keywords: ["event loop", "microtask", "queue", "call stack", "resolve", "reject", "pending"],
      hint: "Mention event loop, microtask queue, and Promise states (pending, fulfilled, rejected)."
    },
    {
      id: 4,
      q: "What are React Hooks rules and what problem did Hooks solve over Class components?",
      keywords: ["top level", "lifecycle", "state", "reusability", "functional", "this keyword", "custom hooks"],
      hint: "Rules: only call at top level, only in React functions. Solved wrapper hell and messy lifecycle methods."
    }
  ],
  backend: [
    {
      id: 1,
      q: "Compare SQL relational databases vs NoSQL databases. When would you use MongoDB over MySQL?",
      keywords: ["acid", "schema", "table", "document", "relational", "scale", "joins", "json"],
      hint: "Relational ACID compliance and structured schema vs schema-less document scale and unstructured data."
    },
    {
      id: 2,
      q: "How does JWT authentication work and how do you securely store access tokens?",
      keywords: ["header", "payload", "signature", "secret", "httponly", "cookie", "xss", "csrf"],
      hint: "Token structure (Header.Payload.Signature), HttpOnly cookies vs localStorage security trade-offs."
    },
    {
      id: 3,
      q: "Explain database indexing and how it speeds up query execution.",
      keywords: ["b-tree", "lookup", "speed", "overhead", "write", "primary key", "binary search"],
      hint: "B-Tree structures, faster SELECT lookups, trade-off on INSERT/UPDATE overhead."
    },
    {
      id: 4,
      q: "What is middleware in Express.js and how does the next() function work?",
      keywords: ["req", "res", "next", "pipeline", "interceptor", "logging", "auth", "error handling"],
      hint: "Functions that access request and response objects and pass control to the next middleware in line."
    }
  ],
  fullstack: [
    {
      id: 1,
      q: "Walk me through how a RESTful API request travels from client to server and back.",
      keywords: ["dns", "http", "headers", "middleware", "controller", "database", "json", "status code"],
      hint: "DNS lookup, TCP handshake, HTTP headers, Express middleware, DB query, JSON response."
    },
    {
      id: 2,
      q: "What strategies do you use to optimize fullstack web application performance?",
      keywords: ["caching", "cdn", "code splitting", "indexing", "lazy load", "compression", "redis"],
      hint: "Code splitting, lazy loading, caching (Redis/CDN), image optimization, DB query indexing."
    },
    {
      id: 3,
      q: "How do CORS policies work and how do you configure them in Node/Express?",
      keywords: ["origin", "cross-origin", "preflight", "options", "header", "access-control-allow-origin"],
      hint: "Browser security mechanism, Access-Control-Allow-Origin header, preflight OPTIONS requests."
    }
  ],
  ai_cloud: [
    {
      id: 1,
      q: "What is the difference between supervised, unsupervised, and reinforcement learning?",
      keywords: ["labeled", "unlabeled", "clustering", "reward", "agent", "classification", "regression"],
      hint: "Supervised uses labeled data, unsupervised discovers patterns/clusters, RL uses agents & rewards."
    },
    {
      id: 2,
      q: "Explain what Docker containerization is and how it differs from a Virtual Machine.",
      keywords: ["kernel", "isolation", "hypervisor", "lightweight", "image", "host os", "resource"],
      hint: "Containers share the host OS kernel and are lightweight, while VMs virtualize entire hardware with hypervisor."
    }
  ],
  hr: [
    {
      id: 1,
      q: "Tell me about a difficult technical challenge you faced and how you overcame it.",
      keywords: ["challenge", "problem", "solution", "debug", "team", "learned", "result"],
      hint: "Use the STAR method: Situation, Task, Action, Result."
    },
    {
      id: 2,
      q: "Where do you see yourself professionally in the next 3 to 5 years?",
      keywords: ["growth", "leadership", "skills", "impact", "architecture", "mentorship"],
      hint: "Highlight your commitment to continuous learning, leadership, and driving impact."
    }
  ]
};

export const getQuestions = (req, res) => {
  const domain = (req.query.domain || 'fullstack').toLowerCase();
  const list = COMPREHENSIVE_QUESTIONS[domain] || COMPREHENSIVE_QUESTIONS.fullstack;
  return res.json({ success: true, domain, total: list.length, questions: list });
};

/**
 * Real-time step evaluator: analyzes single answer and returns dynamic follow-up probe
 */
export const evaluateStep = async (req, res) => {
  try {
    const { question, answer, domain } = req.body;
    if (!question || !answer) {
      return res.status(400).json({ success: false, message: 'Question and answer are required.' });
    }

    // Filler word & pacing analysis
    const fillers = ['um', 'uh', 'like', 'actually', 'basically', 'you know', 'sort of'];
    const lowerAns = answer.toLowerCase();
    const words = lowerAns.split(/\s+/).filter(Boolean);
    const fillerCount = fillers.reduce((acc, f) => {
      const reg = new RegExp(`\\b${f}\\b`, 'g');
      const matches = lowerAns.match(reg);
      return acc + (matches ? matches.length : 0);
    }, 0);

    const evaluation = await evaluateAnswerAndFollowUp(question, answer, domain || 'fullstack');

    return res.json({
      success: true,
      ...evaluation,
      speechAnalytics: {
        wordCount: words.length,
        fillerCount,
        clarityScore: Math.max(40, 100 - (fillerCount * 12)),
        fillerSummary: fillerCount === 0 ? 'Clean, confident delivery without filler words!' : `Detected ${fillerCount} filler word(s) (${fillers.filter(f => lowerAns.includes(f)).join(', ')})`
      }
    });
  } catch (err) {
    console.error('Evaluate Step Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to evaluate answer.' });
  }
};

export const evaluateInterview = async (req, res) => {
  try {
    const { domain, answers } = req.body; // answers: [{ questionId, question, answer }]
    if (!answers || !Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({ success: false, message: 'Interview answers are required for evaluation.' });
    }

    const questionSet = COMPREHENSIVE_QUESTIONS[domain] || COMPREHENSIVE_QUESTIONS.fullstack;

    let totalPoints = 0;
    const evaluatedAnswers = answers.map((item, idx) => {
      const matchedQ = questionSet.find(q => q.id === item.questionId) || questionSet[idx];
      const targetKeywords = matchedQ?.keywords || [];
      const userText = (item.answer || '').toLowerCase();

      let matchedCount = 0;
      const matchedWords = [];
      const missedWords = [];

      targetKeywords.forEach(kw => {
        if (userText.includes(kw.toLowerCase())) {
          matchedCount++;
          matchedWords.push(kw);
        } else {
          missedWords.push(kw);
        }
      });

      const wordCount = userText.trim().split(/\s+/).filter(Boolean).length;
      let qScore = 0;

      if (wordCount < 10) {
        qScore = 30;
      } else {
        const keywordRatio = targetKeywords.length > 0 ? (matchedCount / targetKeywords.length) : 0.7;
        const lengthFactor = Math.min(1.0, wordCount / 50);
        qScore = Math.round((keywordRatio * 70) + (lengthFactor * 30));
        qScore = Math.max(35, Math.min(100, qScore));
      }

      totalPoints += qScore;

      return {
        question: item.question || matchedQ?.q,
        userAnswer: item.answer,
        score: qScore,
        matchedKeywords: matchedWords,
        suggestedKeyPoints: missedWords,
        feedback: qScore >= 80 
          ? 'Strong technical explanation with clear conceptual understanding.'
          : qScore >= 60 
          ? 'Good attempt. Consider expanding on core internal mechanics and trade-offs.'
          : 'Answer is too brief or missing fundamental technical terms.'
      };
    });

    const overallScore = Math.round(totalPoints / answers.length);

    let summary = '';
    if (overallScore >= 80) {
      summary = 'Outstanding performance! You displayed solid grasp of engineering fundamentals and conveyed technical depth clearly.';
    } else if (overallScore >= 65) {
      summary = 'Good job! You communicated the high-level concepts well. To stand out, incorporate more specific keywords and production trade-offs.';
    } else {
      summary = 'You need more preparation. Practice structuring answers using concrete examples and explaining the "why" and "how".';
    }

    // Save session
    const userId = req.user?.id || 1;
    const { pool, isConnected } = getDB();

    if (isConnected && pool) {
      try {
        await pool.query(
          'INSERT INTO interview_sessions (user_id, domain, total_questions, score, answers, feedback) VALUES (?, ?, ?, ?, ?, ?)',
          [userId, domain || 'fullstack', answers.length, overallScore, JSON.stringify(evaluatedAnswers), summary]
        );
      } catch (dbErr) {
        console.warn('DB Interview Insert Warning:', dbErr.message);
      }
    } else {
      memoryStore.interview_sessions.push({
        id: memoryStore.interview_sessions.length + 1,
        user_id: userId,
        domain,
        score: overallScore,
        answers: evaluatedAnswers,
        feedback: summary,
        created_at: new Date()
      });
    }

    return res.json({
      success: true,
      domain: domain || 'fullstack',
      overallScore,
      summary,
      results: evaluatedAnswers
    });
  } catch (err) {
    console.error('Interview Evaluation Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to evaluate interview.' });
  }
};

export const getInterviewHistory = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { pool, isConnected } = getDB();

    if (isConnected && pool) {
      const [rows] = await pool.query(
        'SELECT * FROM interview_sessions WHERE user_id = ? ORDER BY completed_at DESC LIMIT 10',
        [userId]
      );
      return res.json({ success: true, history: rows });
    } else {
      const list = memoryStore.interview_sessions.filter(s => s.user_id === userId);
      return res.json({ success: true, history: list });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch interview history.' });
  }
};
