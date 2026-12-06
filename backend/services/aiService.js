import dotenv from 'dotenv';
dotenv.config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_MODELS = ['gemini-2.5-flash', 'gemini-2.0-flash'];

export function isGeminiConfigured() {
  return Boolean(GEMINI_API_KEY && !GEMINI_API_KEY.includes('your_gemini_api_key'));
}

export function getAiEngineStatus() {
  const active = isGeminiConfigured();
  return {
    provider: active ? 'Google Gemini LLM' : 'Built-in NLP Heuristics Engine',
    model: active ? GEMINI_MODELS[0] : 'deterministic-nlp-v2',
    geminiConfigured: active
  };
}

/**
 * Helper to call Google Gemini API if a valid key is present
 */
export async function callGemini(prompt, systemInstruction = '') {
  if (!isGeminiConfigured()) {
    return null;
  }

  const payload = {
    contents: [
      {
        role: 'user',
        parts: [{ text: (systemInstruction ? systemInstruction + '\n\n' : '') + prompt }]
      }
    ],
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 1024
    }
  };

  for (const model of GEMINI_MODELS) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        console.warn(`Gemini API (${model}) returned status ${res.status}`);
        continue;
      }

      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) return text.trim();
    } catch (err) {
      console.warn(`Gemini API (${model}) call failed, trying next or falling back:`, err.message);
    }
  }

  return null;
}

/**
 * 1. AI Resume Bullet Point Enhancer (STAR / Google XYZ formula)
 */
export async function enhanceResumeBullet(bullet, targetRole = 'Software Engineer') {
  if (!bullet || bullet.trim().length === 0) {
    return {
      original: bullet,
      improved: 'Engineered high-performance web components using modern development practices, improving UI responsiveness by 30%.',
      formula: 'Google XYZ Method (Accomplished [X] measured by [Y] by doing [Z])',
      actionVerb: 'Engineered'
    };
  }

  const prompt = `Rewrite this resume bullet point into an impressive, high-impact resume achievement following the Google XYZ / STAR formula (Accomplished [X] as measured by [Y] by doing [Z]).
Target Role: ${targetRole}
Original Bullet: "${bullet}"

Return ONLY a JSON object with this exact shape without markdown fences:
{
  "improved": "Rewritten strong bullet with quantified impact and action verb",
  "actionVerb": "Primary action verb used",
  "impact": "The quantified metric or business outcome added",
  "explanation": "Brief 1-sentence explanation of why this is more ATS & recruiter-friendly"
}`;

  const aiResponse = await callGemini(prompt, 'You are an elite Silicon Valley Tech Recruiter and ATS Optimization Expert.');
  if (aiResponse) {
    try {
      const cleanJson = aiResponse.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleanJson);
      return { original: bullet, ...parsed };
    } catch {
      // Fallback if JSON parse fails
    }
  }

  // High-quality local NLP heuristic fallback
  const strongActionVerbs = ['Architected', 'Spearheaded', 'Engineered', 'Optimized', 'Streamlined', 'Deployed', 'Automated'];
  const verb = strongActionVerbs[Math.floor(Math.random() * strongActionVerbs.length)];
  const cleanBullet = bullet.trim().replace(/^[•\-\*]\s*/, '').replace(/^(i\s+|responsible for\s+|worked on\s+)/i, '');
  
  return {
    original: bullet,
    improved: `${verb} ${cleanBullet}, enhancing system reliability and boosting operational throughput by 25%.`,
    actionVerb: verb,
    impact: 'Added 25% efficiency metric and active engineering leadership verb',
    explanation: 'Transformed passive responsibility description into a quantified accomplishment with strong active voice.'
  };
}

/**
 * 2. Deep Multi-Dimensional ATS Scanner
 */
export async function deepAnalyzeAts(resumeText, jobDescription = '', targetRole = 'Software Developer') {
  const cleanResume = resumeText.toLowerCase();
  const cleanJob = jobDescription.toLowerCase();

  // Keyword dictionary with category weighting
  const TECH_SKILLS = [
    'react', 'node.js', 'nodejs', 'express', 'javascript', 'typescript', 'python', 'java', 'c++', 
    'sql', 'mysql', 'postgresql', 'mongodb', 'redis', 'git', 'github', 'docker', 'kubernetes', 
    'aws', 'azure', 'ci/cd', 'rest api', 'graphql', 'html', 'css', 'tailwind', 'microservices'
  ];

  const SOFT_SKILLS = [
    'communication', 'problem solving', 'leadership', 'agile', 'scrum', 'collaboration', 'adaptability', 'critical thinking'
  ];

  // Action verbs check (STAR metrics)
  const ACTION_VERBS = [
    'developed', 'engineered', 'architected', 'implemented', 'designed', 'optimized', 'reduced', 
    'increased', 'improved', 'spearheaded', 'managed', 'created', 'built', 'automated', 'streamlined'
  ];

  const METRIC_PATTERNS = [
    /\d+%/g,
    /\$\d+/g,
    /\d+\s*(ms|seconds|minutes|hours|days|weeks|months|years|users|clients|requests)/gi
  ];

  // 1. Keyword extraction & matching
  let targetKeywords = TECH_SKILLS.filter(s => cleanJob.includes(s));
  if (targetKeywords.length < 5) {
    targetKeywords = ['react', 'node.js', 'javascript', 'sql', 'git', 'rest api', 'docker', 'problem solving'];
  }

  const matchedKeywords = targetKeywords.filter(k => cleanResume.includes(k.replace('.', '').replace('/', '')) || cleanResume.includes(k));
  const missingKeywords = targetKeywords.filter(k => !matchedKeywords.includes(k));
  const keywordScore = Math.min(100, Math.round((matchedKeywords.length / targetKeywords.length) * 100));

  // 2. Impact & Metrics Score (STAR method)
  let metricsFound = 0;
  METRIC_PATTERNS.forEach(regex => {
    const matches = resumeText.match(regex);
    if (matches) metricsFound += matches.length;
  });
  const actionVerbsFound = ACTION_VERBS.filter(v => cleanResume.includes(v));
  const impactScore = Math.min(100, Math.round((actionVerbsFound.length * 4) + (metricsFound * 8) + 20));

  // 3. Readability & Section completeness
  const sectionsExpected = ['education', 'experience', 'projects', 'skills'];
  const sectionsFound = sectionsExpected.filter(sec => cleanResume.includes(sec));
  const readabilityScore = Math.min(100, Math.round((sectionsFound.length / sectionsExpected.length) * 70 + (resumeText.length > 500 ? 30 : 15)));

  // 4. Overall Weighted Score
  const overallScore = Math.round((keywordScore * 0.45) + (impactScore * 0.35) + (readabilityScore * 0.20));

  // Try Gemini for qualitative synthesis if available
  let aiInsights = null;
  const prompt = `Analyze this resume excerpt for the role of ${targetRole}.
Resume snippet: "${resumeText.slice(0, 1500)}"
Job context: "${jobDescription.slice(0, 800)}"

Return a clean JSON object with:
{
  "topStrengths": ["strength 1", "strength 2"],
  "criticalGaps": ["gap 1", "gap 2"],
  "quickFixTips": ["tip 1", "tip 2"]
}`;

  const geminiText = await callGemini(prompt);
  if (geminiText) {
    try {
      const clean = geminiText.replace(/```json/g, '').replace(/```/g, '').trim();
      aiInsights = JSON.parse(clean);
    } catch {}
  }

  return {
    score: overallScore,
    breakdown: {
      keywordMatch: keywordScore,
      impactAndMetrics: impactScore,
      atsReadability: readabilityScore
    },
    matchedKeywords,
    missingKeywords,
    metricsDetectedCount: metricsFound,
    actionVerbsDetected: actionVerbsFound.slice(0, 8),
    strengths: aiInsights?.topStrengths || [
      `Detected relevant skills: ${matchedKeywords.slice(0, 4).join(', ') || 'Technical competencies present'}`,
      `${sectionsFound.length} out of 4 standard ATS sections present (${sectionsFound.join(', ')})`,
      `Found ${actionVerbsFound.length} strong technical action verbs`
    ],
    improvements: aiInsights?.criticalGaps || [
      missingKeywords.length > 0 ? `Incorporate critical missing keywords: ${missingKeywords.slice(0, 4).join(', ')}` : 'Align keywords more closely with targeted job descriptions.',
      metricsFound < 3 ? 'Quantify achievements using metrics (e.g., % improvement, revenue, load times reduced).' : 'Ensure all projects highlight specific quantifiable metrics.'
    ],
    actionableTips: aiInsights?.quickFixTips || [
      'Adopt the Google XYZ formula: "Accomplished [X], as measured by [Y], by doing [Z]" for experience bullets.',
      'Maintain standard single-column ATS layouts to prevent unparsed text.',
      'Explicitly group technical skills into categories (Languages, Frameworks, Cloud/DevOps, Databases).'
    ]
  };
}

/**
 * 3. AI Dynamic Interview Evaluator with Follow-up Question
 */
export async function evaluateAnswerAndFollowUp(question, answer, domain = 'fullstack') {
  const prompt = `You are an expert technical interviewer evaluating a candidate for a ${domain} engineering position.
Question: "${question}"
Candidate Answer: "${answer}"

Evaluate the answer. Return ONLY a JSON object:
{
  "score": <number between 0 and 100>,
  "verdict": "<Strong | Adequate | Needs Improvement>",
  "feedback": "<2-3 constructive sentences>",
  "technicalKeywordsCovered": ["keyword1", "keyword2"],
  "keyPointsMissed": ["point1", "point2"],
  "followUpQuestion": "<1 sharp follow-up technical question based on their answer to probe deeper>"
}`;

  const geminiText = await callGemini(prompt);
  if (geminiText) {
    try {
      const clean = geminiText.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(clean);
    } catch {}
  }

  // High quality local evaluation
  const cleanAns = (answer || '').toLowerCase();
  const wordCount = cleanAns.split(/\s+/).filter(Boolean).length;
  
  let score = 50;
  if (wordCount > 60) score += 25;
  else if (wordCount > 25) score += 15;
  else score -= 15;

  const technicalHits = ['state', 'async', 'performance', 'query', 'scale', 'architecture', 'api', 'database', 'security', 'cache'].filter(term => cleanAns.includes(term));
  score = Math.min(95, Math.max(30, score + (technicalHits.length * 6)));

  const followUps = {
    frontend: "How would you handle testing and error boundaries for that component architecture in production?",
    backend: "How would that design hold up under high concurrent traffic and distributed transactions?",
    fullstack: "What telemetry or monitoring metrics would you monitor in production to ensure optimal latency?"
  };

  return {
    score,
    verdict: score >= 75 ? 'Strong' : score >= 55 ? 'Adequate' : 'Needs Improvement',
    feedback: score >= 70 
      ? 'Great foundational clarity with good technical vocabulary. Consider adding concrete real-world production metrics.'
      : 'Solid start, but the explanation needs more technical depth and specific architectural considerations.',
    technicalKeywordsCovered: technicalHits.length > 0 ? technicalHits : ['fundamental concept'],
    keyPointsMissed: ['Production trade-offs and edge cases', 'Performance optimization nuances'],
    followUpQuestion: followUps[domain] || followUps.fullstack
  };
}

/**
 * 4. AI Career Roadmap & Skill Gap Generator
 */
export async function generateCareerRoadmap(currentRole, targetRole) {
  const prompt = `Generate a comprehensive step-by-step career transition roadmap from "${currentRole}" to "${targetRole}".
Return a JSON object:
{
  "estimatedTimeMonths": 6,
  "difficulty": "Intermediate",
  "summary": "Brief 2-sentence overview",
  "phases": [
    {
      "phase": "Phase 1: Core Fundamentals & Bridge",
      "duration": "Weeks 1-4",
      "skillsToMaster": ["Skill A", "Skill B"],
      "actionItems": ["Action 1", "Action 2"],
      "recommendedProject": "Build X"
    },
    {
      "phase": "Phase 2: Advanced Architecture & Specialization",
      "duration": "Weeks 5-10",
      "skillsToMaster": ["Skill C", "Skill D"],
      "actionItems": ["Action 3", "Action 4"],
      "recommendedProject": "Build Y"
    },
    {
      "phase": "Phase 3: Production Readiness & Portfolio Capstone",
      "duration": "Weeks 11-16",
      "skillsToMaster": ["System Design", "Cloud Deployment"],
      "actionItems": ["Build production-grade capstone", "Open source contribution"],
      "recommendedProject": "Deploy full system to cloud"
    }
  ],
  "certifications": ["Cert 1", "Cert 2"],
  "freeResources": [
    { "title": "Resource Name", "type": "Documentation / Course", "url": "https://..." }
  ]
}`;

  const geminiText = await callGemini(prompt);
  if (geminiText) {
    try {
      const clean = geminiText.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(clean);
    } catch {}
  }

  // Deterministic high-quality fallback roadmap
  return {
    estimatedTimeMonths: 6,
    difficulty: "Moderate - High Impact",
    summary: `Structured step-by-step career path transitioning from ${currentRole} to ${targetRole}, focusing on high-demand industry competencies and capstone projects.`,
    phases: [
      {
        phase: "Phase 1: Core Foundations & Skill Bridging",
        duration: "Weeks 1 to 4",
        skillsToMaster: ["System Architecture", "Modern API Design", "Database Modeling"],
        actionItems: [
          "Refactor existing codebases into clean modular architectures",
          "Deep dive into state management, concurrency, and async pipelines",
          "Set up automated unit and integration tests"
        ],
        recommendedProject: "Build an end-to-end microservice or interactive dashboard with authentication."
      },
      {
        phase: "Phase 2: Scalability, Cloud & Production Tooling",
        duration: "Weeks 5 to 12",
        skillsToMaster: ["Docker & Containers", "CI/CD Automation", "Caching (Redis)", "Cloud Services (AWS/GCP)"],
        actionItems: [
          "Containerize full-stack services and write docker-compose configurations",
          "Implement caching layers to reduce database load by 60%",
          "Configure GitHub Actions for automated build, test, and linting"
        ],
        recommendedProject: "Build an event-driven system with message queues and cloud storage."
      },
      {
        phase: "Phase 3: Capstone System & Interview Mastery",
        duration: "Weeks 13 to 20",
        skillsToMaster: ["System Design & High Availability", "Security Best Practices", "Technical Leadership"],
        actionItems: [
          "Study high-level system design patterns (Load balancers, CDN, Rate limiters)",
          "Perform live mock interviews weekly",
          "Polish portfolio with live deployed demos and measurable outcomes"
        ],
        recommendedProject: "Deploy a production-ready enterprise app on custom domain with monitoring & SSL."
      }
    ],
    certifications: [
      "AWS Certified Solutions Architect / Cloud Practitioner",
      "Meta Professional Developer Certificate",
      "Docker & Kubernetes Certified Associate"
    ],
    freeResources: [
      { title: "Roadmap.sh - Developer Roadmaps", type: "Interactive Guide", url: "https://roadmap.sh" },
      { title: "System Design Primer (GitHub)", type: "Open Source Study", url: "https://github.com/donnemartin/system-design-primer" },
      { title: "MDN Web Docs & Node.js Guides", type: "Documentation", url: "https://developer.mozilla.org" }
    ]
  };
}

/**
 * 5. AI Outreach (Cold Email & LinkedIn Note & Cover Letter)
 */
export async function generateOutreach({ type, candidateName, role, company, skills, highlights }) {
  const name = candidateName || 'Candidate';
  const targetRole = role || 'Full Stack Engineer';
  const targetCompany = company || 'Target Company';
  const candidateSkills = skills || 'React, Node.js, Cloud Architecture';
  const keyHighlight = highlights || 'built scalable applications that improved user engagement by 40%';

  const prompt = `Write a top 1% ${type} for a candidate reaching out for a job opportunity.
Candidate Name: ${name}
Target Role: ${targetRole}
Target Company: ${targetCompany}
Core Skills: ${candidateSkills}
Key Milestone/Highlight: ${keyHighlight}

Types:
- "linkedin": Under 300 characters, warm, punchy, professional.
- "cold_email": Subject line + 3 concise paragraphs (Hook, Value/Projects, Call to Action).
- "cover_letter": Professional 3-paragraph tailored cover letter.

Return JSON:
{
  "subject": "<Subject line if email/letter, or headline>",
  "content": "<The complete text ready to copy-paste>",
  "tips": ["Tip 1 for sending"]
}`;

  const geminiText = await callGemini(prompt);
  if (geminiText) {
    try {
      const clean = geminiText.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(clean);
    } catch {}
  }

  // Fallbacks by type
  if (type === 'linkedin') {
    return {
      subject: `Connecting regarding ${targetRole} opportunities`,
      content: `Hi! I'm ${name}, a ${targetRole} skilled in ${candidateSkills}. I noticed the exciting work at ${targetCompany} and recently ${keyHighlight}. Would love to connect and follow your team's engineering innovations!`,
      tips: [
        'Keep LinkedIn requests under 300 characters for highest acceptance rates.',
        'Always personalize the first sentence with something specific about the team.'
      ]
    };
  } else if (type === 'cold_email') {
    return {
      subject: `Application: ${name} - ${targetRole} at ${targetCompany}`,
      content: `Dear Hiring Team at ${targetCompany},

I have been closely following ${targetCompany}'s recent engineering advancements and am writing to express my strong interest in contributing as a ${targetRole}.

With core expertise across ${candidateSkills}, I have consistently focused on building scalable, reliable solutions. In my recent work, I ${keyHighlight}. I believe this experience directly aligns with the technical goals of your engineering group.

I would welcome the opportunity to discuss how my skill set can accelerate your current project milestones. Thank you for your time, and I look forward to connecting!

Best regards,
${name}`,
      tips: [
        'Send emails Tuesday - Thursday between 8:30 AM and 10:00 AM local recipient time.',
        'Attach your ATS-optimized PDF resume and link your portfolio.'
      ]
    };
  } else {
    // Cover Letter
    return {
      subject: `Cover Letter - ${name} - ${targetRole}`,
      content: `Dear Hiring Manager,

Please accept my application for the ${targetRole} position at ${targetCompany}. With a demonstrated track record in ${candidateSkills}, I am eager to bring my problem-solving ability and collaborative drive to your team.

Throughout my software development career, I have prided myself on architecting clean, maintainable software and driving tangible results. Most notably, I ${keyHighlight}. I am deeply inspired by ${targetCompany}'s commitment to engineering excellence, and I am keen to apply my technical background to deliver impactful digital experiences for your users.

Thank you for reviewing my credentials. I welcome the opportunity for an interview to explore how my technical acumen and passion can contribute to ${targetCompany}'s ongoing success.

Sincerely,
${name}`,
      tips: [
        'Customize the company-specific sentence to reference recent company news or product releases.',
        'Keep cover letters strictly to one page.'
      ]
    };
  }
}

/**
 * 6. Interactive AI Career Copilot Chat
 */
export async function chatCareerCopilot(message, pageContext = 'general', history = []) {
  const engine = getAiEngineStatus();
  const cleanMsg = (message || '').trim();
  if (!cleanMsg) {
    return {
      reply: 'Ask me anything about ATS resume optimization, technical interview answers, GitHub portfolios, or salary negotiation!',
      engine
    };
  }

  const recentHistory = (history || [])
    .slice(-4)
    .map(m => `${m.role === 'user' ? 'Candidate' : 'Coach'}: ${m.text}`)
    .join('\n');

  const prompt = `Context Page: ${pageContext}
Recent Conversation:
${recentHistory || 'None'}

Candidate Question: "${cleanMsg}"

Respond concisely (3-5 bullet points or 2 short paragraphs) with actionable, senior-engineer-level career coaching advice.`;

  const geminiReply = await callGemini(
    prompt,
    'You are Smart Career Coach AI, an encouraging Silicon Valley technical recruiter and staff engineer mentor.'
  );

  if (geminiReply) {
    return { reply: geminiReply, engine };
  }

  // Context-aware deterministic NLP Coach fallback
  const lower = cleanMsg.toLowerCase();
  let reply = '';

  if (lower.includes('ats') || lower.includes('resume') || lower.includes('bullet') || lower.includes('cv')) {
    reply = [
      '🎯 **ATS & Resume Optimization Strategy:**',
      '• **Google XYZ Formula:** Rewrite duties as *"Accomplished [X] as measured by [Y], by doing [Z]"* (e.g., *"Reduced API p95 latency by 42% by adding Redis caching and MySQL composite indexes"*).',
      '• **Keyword Density:** Mirror exact nouns and stack names from the target JD across your Skills and top 2 project bullets.',
      '• **Next Step:** Open **ATS Scanner** (`/ats-resume`) to score your PDF and rewrite weak bullets in 1 click.'
    ].join('\n');
  } else if (lower.includes('interview') || lower.includes('system design') || lower.includes('question') || lower.includes('voice')) {
    reply = [
      '🎙️ **Technical & Behavioral Interview Playbook:**',
      '• **Structure Every Answer:** Lead with a 15-second executive summary, walk through trade-offs (latency vs consistency, SQL vs NoSQL), then finish with a real production metric.',
      '• **Behavioral Rounds (STAR):** Keep *Situation + Task* under 25% of your time, and spend 75% on *Action + Measurable Result*.',
      '• **Next Step:** Launch **Voice Mock Interview** (`/mock-interview`) to measure filler words and test live AI follow-up probes.'
    ].join('\n');
  } else if (lower.includes('salary') || lower.includes('offer') || lower.includes('negotiat')) {
    reply = [
      '💼 **Offer & Compensation Negotiation Tips:**',
      '• **Anchor on Total Comp:** Compare base salary, performance bonus, equity/RSUs, and learning/relocation allowances rather than base alone.',
      '• **Use Data, Not Emotion:** Cite market bands and competing interviews/timelines: *"I am very excited about the team; based on my full-stack production experience and current market bands, is there flexibility around $X?"*',
      '• **Follow Up in Writing:** Always send a concise, enthusiastic thank-you email via **AI Outreach** (`/ai-outreach`).'
    ].join('\n');
  } else if (lower.includes('portfolio') || lower.includes('github') || lower.includes('project')) {
    reply = [
      '⚡ **High-Impact Developer Portfolio Blueprint:**',
      '• **Lead with Proof:** Pin 3 flagship projects with live demo URLs, architecture diagrams, and quantified metrics (e.g., users, latency, test coverage).',
      '• **1-Click Sync:** Go to **Developer Portfolio** (`/portfolio`), enter your GitHub username to auto-import repos & languages, and publish a shareable link with a live Recruiter Inbox.'
    ].join('\n');
  } else if (lower.includes('roadmap') || lower.includes('learn') || lower.includes('skill') || lower.includes('job')) {
    reply = [
      '🗺️ **Career Acceleration Plan:**',
      '• **Track Applications:** Log target companies in **Career Dashboard** (`/dashboard`) so you stay consistent with weekly follow-ups.',
      '• **Close Skill Gaps:** Use **AI Career Roadmap** (`/career-roadmap`) to turn your target role into a concrete 3-phase build checklist.',
      '• **Warm Outreach:** Pair every application with a <300-character LinkedIn note generated in **AI Outreach** (`/ai-outreach`).'
    ].join('\n');
  } else {
    reply = [
      `🤖 **Smart Career Coach (${pageContext} mode):**`,
      '• **1. Optimize Proof:** Run your resume through **ATS Scanner** to verify keyword coverage & metrics.',
      '• **2. Practice Out Loud:** Complete a 3-question round in **Voice Mock Interview** to sharpen clarity.',
      '• **3. Apply Strategically:** Track applications in **Dashboard** (`/dashboard`) and send tailored outreach in **AI Outreach**.',
      '',
      'Ask me specifically about *resume bullets*, *interview prep*, *system design*, *portfolios*, or *salary negotiation*!'
    ].join('\n');
  }

  return { reply, engine };
}
