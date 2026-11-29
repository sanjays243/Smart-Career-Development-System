import { getDB, memoryStore } from '../config/db.js';
import { evaluateAnswerAndFollowUp } from '../services/aiService.js';

const COMPREHENSIVE_QUESTIONS = {
  frontend: [
    {
      id: 1,
      q: "Explain Virtual DOM in React and how it improves rendering performance.",
      keywords: ["reconciliation", "diffing", "batch", "real dom", "tree", "fiber", "state"],
      hint: "Focus on reconciliation, diffing algorithm, and batching DOM updates.",
      sample: "The Virtual DOM is an in-memory lightweight JavaScript representation of the real DOM. When state or props change, React runs its diffing algorithm (reconciliation) to identify exact changes, batches updates, and applies only those modifications to the real browser DOM, minimizing expensive reflows."
    },
    {
      id: 2,
      q: "What is the difference between CSS Flexbox and CSS Grid? When would you use each?",
      keywords: ["1d", "2d", "dimension", "row", "column", "layout", "flex", "grid"],
      hint: "Flexbox is 1-dimensional (row OR column), Grid is 2-dimensional (rows AND columns).",
      sample: "Flexbox is designed for 1-dimensional layouts (aligning items along a single row or column), whereas CSS Grid is designed for 2-dimensional layouts (managing rows and columns simultaneously). I use Flexbox for component-level alignment and navbars, and Grid for overall page scaffolding."
    },
    {
      id: 3,
      q: "How do JavaScript Promises and async/await work under the hood?",
      keywords: ["event loop", "microtask", "queue", "call stack", "resolve", "reject", "pending"],
      hint: "Mention event loop, microtask queue, and Promise states (pending, fulfilled, rejected).",
      sample: "Promises represent asynchronous operations with three states: pending, fulfilled, or rejected. Callbacks for resolved Promises are placed into the microtask queue, which has higher execution priority in the event loop than the macrotask queue. async/await provides synchronous-looking syntax on top of Promises."
    },
    {
      id: 4,
      q: "What are React Hooks rules and what problem did Hooks solve over Class components?",
      keywords: ["top level", "lifecycle", "state", "reusability", "functional", "this keyword", "custom hooks"],
      hint: "Rules: only call at top level, only in React functions. Solved wrapper hell and messy lifecycle methods.",
      sample: "React Hooks rules require calling hooks only at the top level and only within React functional components. Hooks solved the problems of complex lifecycle method fragmentation, 'this' keyword binding confusion, and wrapper hell by enabling state and side-effect reuse through custom hooks."
    }
  ],
  backend: [
    {
      id: 1,
      q: "Compare SQL relational databases vs NoSQL databases. When would you use MongoDB over MySQL?",
      keywords: ["acid", "schema", "table", "document", "relational", "scale", "joins", "json"],
      hint: "Relational ACID compliance and structured schema vs schema-less document scale and unstructured data.",
      sample: "SQL databases like MySQL offer rigid schemas, structured tables, and strict ACID transactions, making them ideal for financial transactions, auth, and complex relational models. NoSQL databases like MongoDB provide flexible JSON document schemas and horizontal scaling, suited for rapidly evolving unstructured data."
    },
    {
      id: 2,
      q: "How does JWT authentication work and how do you securely store access tokens?",
      keywords: ["header", "payload", "signature", "secret", "httponly", "cookie", "xss", "csrf"],
      hint: "Token structure (Header.Payload.Signature), HttpOnly cookies vs localStorage security trade-offs.",
      sample: "JWT consists of Header, Payload, and cryptographic Signature. The server issues a signed token upon authentication. For optimal security, tokens should be stored in HttpOnly, Secure, SameSite cookies to mitigate XSS attacks, preventing malicious client scripts from reading the token."
    },
    {
      id: 3,
      q: "Explain database indexing and how it speeds up query execution.",
      keywords: ["b-tree", "lookup", "speed", "overhead", "write", "primary key", "binary search"],
      hint: "B-Tree structures, faster SELECT lookups, trade-off on INSERT/UPDATE overhead.",
      sample: "A database index creates a balanced B-Tree structure on indexed columns, reducing search complexity from O(N) full table scans to O(log N) lookups. While this drastically improves read (SELECT) performance, it introduces extra overhead on write operations (INSERT, UPDATE, DELETE)."
    },
    {
      id: 4,
      q: "What is middleware in Express.js and how does the next() function work?",
      keywords: ["req", "res", "next", "pipeline", "interceptor", "logging", "auth", "error handling"],
      hint: "Functions that access request and response objects and pass control to the next middleware in line.",
      sample: "Middleware functions in Express have access to req, res, and the next middleware function in the request-response cycle. Invoking next() passes execution to the next middleware handler in the pipeline. Middleware is essential for logging, CORS, token verification, and error handling."
    }
  ],
  fullstack: [
    {
      id: 1,
      q: "Walk me through how a RESTful API request travels from client to server and back.",
      keywords: ["dns", "http", "headers", "middleware", "controller", "database", "json", "status code"],
      hint: "DNS lookup, TCP handshake, HTTP headers, Express middleware, DB query, JSON response.",
      sample: "When a client initiates an API request, it performs a DNS lookup to find the IP, then establishes a TCP 3-way handshake and TLS handshake for HTTPS. The HTTP request containing headers, method, and payload arrives at the Express server. Middleware executes CORS and auth checks, the route controller processes business logic and queries MySQL, and sends back a JSON response with status code 200 OK."
    },
    {
      id: 2,
      q: "What strategies do you use to optimize fullstack web application performance?",
      keywords: ["caching", "cdn", "code splitting", "indexing", "lazy load", "compression", "redis"],
      hint: "Code splitting, lazy loading, caching (Redis/CDN), image optimization, DB query indexing.",
      sample: "On the frontend, I apply route code-splitting, lazy loading, image WebP conversion, and CDN asset caching. On the backend, I leverage Redis for query caching, add indexes to frequent relational join columns, enable gzip compression, and use database connection pooling."
    },
    {
      id: 3,
      q: "How do CORS policies work and how do you configure them in Node/Express?",
      keywords: ["origin", "cross-origin", "preflight", "options", "header", "access-control-allow-origin"],
      hint: "Browser security mechanism, Access-Control-Allow-Origin header, preflight OPTIONS requests.",
      sample: "CORS is a browser security mechanism that restricts cross-origin HTTP requests. For non-simple requests, the browser sends an OPTIONS preflight request. In Express, we configure the cors middleware to define allowed origins, methods (GET, POST, etc.), and permitted headers."
    }
  ],
  ai_cloud: [
    {
      id: 1,
      q: "What is the difference between supervised, unsupervised, and reinforcement learning?",
      keywords: ["labeled", "unlabeled", "clustering", "reward", "agent", "classification", "regression"],
      hint: "Supervised uses labeled data, unsupervised discovers patterns/clusters, RL uses agents & rewards.",
      sample: "Supervised learning trains on labeled datasets for classification and regression tasks. Unsupervised learning identifies hidden patterns or groupings in unlabeled data. Reinforcement learning trains autonomous agents to maximize reward functions through environmental exploration."
    },
    {
      id: 2,
      q: "Explain what Docker containerization is and how it differs from a Virtual Machine.",
      keywords: ["kernel", "isolation", "hypervisor", "lightweight", "image", "host os", "resource"],
      hint: "Containers share the host OS kernel and are lightweight, while VMs virtualize entire hardware with hypervisor.",
      sample: "Docker containers virtualize at the OS level, sharing the host kernel with isolated user spaces, making them lightweight and fast to boot. Virtual machines virtualize full hardware using a hypervisor, requiring an entire operating system for each VM, which consumes far more memory and storage."
    }
  ],
  hr: [
    {
      id: 1,
      q: "Tell me about a difficult technical challenge you faced and how you overcame it.",
      keywords: ["challenge", "problem", "solution", "debug", "team", "learned", "result"],
      hint: "Use the STAR method: Situation, Task, Action, Result.",
      sample: "During a major release, our application experienced severe latency spikes due to database connection exhaustion. Using the STAR method, I profiled slow queries, identified missing indexes on relational foreign keys, and integrated a Redis caching layer for read-heavy routes. This reduced query overhead by 65% and brought response times under 100ms."
    },
    {
      id: 2,
      q: "Where do you see yourself professionally in the next 3 to 5 years?",
      keywords: ["growth", "leadership", "skills", "impact", "architecture", "mentorship"],
      hint: "Highlight your commitment to continuous learning, leadership, and driving impact.",
      sample: "Over the next 3 to 5 years, I envision myself growing into a Senior Full Stack Architect, leading system design on high-traffic distributed applications and mentoring junior developers, while actively integrating modern AI tooling to accelerate developer productivity."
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
