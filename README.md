# 🚀 Smart Career Development System (Smart Career Coach)

An all-in-one, AI-assisted full-stack career preparation platform that helps job seekers, students, and software engineers optimize ATS resumes, practice voice-enabled technical mock interviews, build GitHub-synced developer portfolios, track job applications, and generate personalized career roadmaps and recruiter outreach.

> **Repository:** [github.com/sanjays243/Smart-Career-Development-System](https://github.com/sanjays243/Smart-Career-Development-System)

---

## 📋 Table of Contents
1. [Problem It Solves & Target Users](#-problem-it-solves--target-users)
2. [Core & Additional Features Built](#-core--additional-features-built)
3. [Engineering Concepts, Algorithms & Design Patterns](#-engineering-concepts-algorithms--design-patterns)
4. [Tech Stack](#-tech-stack)
5. [Verified Project Metrics](#-verified-project-metrics)
6. [Database Schema (8 Tables)](#-database-schema-8-tables)
7. [API Reference (38 Endpoints)](#-api-reference-38-endpoints)
8. [Project Directory Structure](#-project-directory-structure)
9. [Local Setup & Installation](#-local-setup--installation)
10. [Ownership & Contribution Summary](#-ownership--contribution-summary)

---

## 🎯 Problem It Solves & Target Users

### Who Uses It?
- **Job Seekers & Tech Graduates:** Students, freshers, and experienced developers preparing resumes, interviews, portfolios, and cold outreach.
- **Recruiters & Hiring Managers (Public Access):** Can view shared candidate portfolios at `/portfolio/:username` and submit inquiries directly into the candidate's **Live Recruiter Inbox**.

### Why It Was Built
Candidates typically juggle 6–7 disconnected tools during a job hunt (ATS checkers, resume formatters, mock interview sites, portfolio hosts, roadmap guides, spreadsheet trackers, and email writers), and frequently fail Applicant Tracking Systems (ATS) due to missing job keywords or passive, unquantified bullet points. **Smart Career Development System** unifies the entire career pipeline into a single cohesive platform with real-time scoring, voice simulation, AI assistance, and persistent tracking.

---

## ✨ Core & Additional Features Built

### 1. 🔍 AI-Powered ATS Resume Analyzer & STAR Enhancer (`/ats-resume`)
- **Multi-Format Upload & Parsing:** Accepts **PDF, DOC, DOCX, and TXT** files (up to 10 MB via `multer` + `pdf-parse`) or direct plain-text pasting alongside a target Job Description.
- **3-Pillar Scoring Breakdown:** Evaluates **Keyword Match (45%)**, **STAR Impact & Metrics (35%)**, and **ATS Readability & Section Completeness (20%)**.
- **Keyword Gap Diagnostics:** Highlights matched vs. missing priority skills, quantified metrics count, action verbs detected, strengths, and actionable optimization tips.
- **One-Click STAR / Google XYZ Bullet Rewriter:** Converts passive job duties (e.g., *"worked on backend APIs"*) into quantified accomplishment statements (`Accomplished [X] as measured by [Y] by doing [Z]`).
- **Recent ATS Scan History:** Tracks past scan scores and target roles (`GET /api/ats/history` + browser cache fallback).

### 2. 📄 Live ATS-Formatted Resume Builder (`/resume-builder`)
- **Real-Time Split-Screen Editor:** Live preview updates as you edit personal details, professional summary, experience, education, skills, and achievements.
- **Saved Resumes Library:** Create new resumes (`POST /api/resumes`), load and update existing drafts (`PUT /api/resumes/:id`), save copies, or delete (`DELETE /api/resumes/:id`).
- **One-Click Print / PDF Export:** Print-ready ATS layout via `window.print()`.

### 3. 🎙️ Interactive Voice AI Mock Interview (`/mock-interview`)
- **5 Engineering & HR Tracks:** Full Stack, Frontend (React/Web), Backend & Systems, AI & Cloud DevOps, and Behavioral & Leadership (15 backend questions with keywords, key angles, and senior-level sample answers).
- **Real-Time Speech-to-Text (STT):** Uses the browser **Web Speech API** (`SpeechRecognition` / `webkitSpeechRecognition`) with continuous dictation, appended transcription, and proactive Chrome/Edge microphone permission detection + unblock guide.
- **Live Audio Waveform Visualizer:** Uses the **Web Audio API** (`AudioContext` + `AnalyserNode`) to display 5 animated equalizer bars and real-time microphone audio levels.
- **AI Text-to-Speech (TTS) Playback:** Reads interview questions and candidate responses aloud via `window.speechSynthesis`.
- **Pacing & Filler Analytics:** Live word counter, filler-word detector (`um`, `uh`, `like`, `actually`, `basically`, `you know`), and clarity score.
- **Instant AI Evaluator & Follow-Up Probes:** Scores individual responses (`0–100`), gives constructive feedback, and poses an adaptive follow-up technical question (`POST /api/interview/evaluate-step`), plus a **Final Readiness Report** (`POST /api/interview/evaluate`) and **Practice Session History**.
- **✨ Fill Sample Answer:** One-click senior-level sample answer insertion for quick testing without a microphone.

### 4. 🌐 Dynamic Developer Portfolio Builder & Live Recruiter Inbox (`/portfolio`, `/portfolio/:username`)
- **1-Click GitHub Sync:** Imports avatar, bio, location, programming languages, and top 6 public repositories (with stars & forks) directly from the **GitHub REST API** (`GET /api/portfolio/sync-github/:githubUsername`).
- **3 Selectable Portfolio Themes:** *Modern Developer Minimalist*, *Cyberpunk Neon Glass*, and *Clean Executive Suite*.
- **Public Shareable URL:** Publishes to `/portfolio/:username` backed by MySQL (`portfolios` table).
- **📬 Live Recruiter Inbox (Additional Feature):** Public visitors/recruiters can send inquiries via the embedded contact form (`POST /api/portfolio/contact/:username`), persisted to the `portfolio_messages` table so the candidate can view unread badges, mark messages read (`PATCH`), and delete messages (`DELETE`) in real time.

### 5. 📊 Career Analytics Dashboard & Job Application Tracker (`/dashboard` — Additional Feature)
- **KPI Command Center:** Aggregates **Overall Readiness %**, **Best ATS Score**, **Average Interview Score**, **Active Job Applications**, and **Recruiter Inbox Unread Count** (`GET /api/dashboard/summary`).
- **Job Application Pipeline Tracker:** Full CRUD tracker (`GET/POST/PATCH/DELETE /api/dashboard/jobs`) supporting 5 pipeline stages (**Wishlist**, **Applied**, **Interviewing**, **Offer**, **Rejected**), stage filtering, compensation notes, and JD links.
- **Recent Activity Panels:** Quick-access summaries of recent ATS scans and voice interview sessions.

### 6. 🤖 Floating AI Career Copilot Assistant (Global Widget — Additional Feature)
- **Available on Every Page:** Persistent bottom-right assistant (`src/components/CareerCopilot.jsx`) backed by `POST /api/copilot/chat`.
- **Context-Aware Guidance:** Knows the active route (`pageContext`), includes quick-prompt chips (bullet rewrites, system design tips, salary negotiation, portfolio reviews), and displays whether **Gemini LLM** or the **NLP Coach** engine is active.

### 7. 🗺️ Interactive AI Career Roadmap (`/career-roadmap`)
- **4 Preset Transition Tracks + Custom Paths:** Generates a 3-phase learning roadmap with duration, skills to master, actionable deliverables, capstone projects, industry certifications, and curated free resources.
- **Persistent Milestone Mastery Progress:** Saves checked tasks and the latest generated roadmap in `localStorage` and renders a live completion percentage bar.

### 8. ✉️ AI Cover Letter & Cold Outreach Generator (`/ai-outreach`)
- **3 Formats:** Generates tailored **Cold Emails**, **LinkedIn Connection Notes** (concise <300-character structure), and **Cover Letters** with strategic sending tips and 1-click copy.

### 9. 🎤 Elevator Pitch & Self-Introduction Generator (`/self-intro`)
- **3 Pitch Templates:** **Standard (60s)**, **New Graduate**, and **Quick 30s Pitch**.
- **Audio Reader & Saved Scripts Library:** Instant TTS playback (`speechSynthesis`) and persistent profile saving (`POST /api/self-intro/save`, `GET /api/self-intro/saved`) with 1-click script reload.

### 10. 🔐 JWT Authentication & Resilient Offline Fallbacks (`/login`)
- **User Accounts:** Registration and sign-in with `bcryptjs` password hashing and 7-day JWT tokens (`POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/profile`), plus seamless guest usage via `optionalToken` middleware.

---

## 🧠 Engineering Concepts, Algorithms & Design Patterns

| Concept / Technique | How It Is Applied in This Project |
| :--- | :--- |
| **Hybrid LLM + Deterministic NLP Fallback** | `backend/services/aiService.js` tries Google Gemini (`gemini-2.5-flash`, then `gemini-2.0-flash`) via REST `fetch` when `GEMINI_API_KEY` is configured. If the key is missing or an API call fails, it seamlessly falls back to a deterministic NLP heuristics engine so the app never breaks. |
| **Weighted Multi-Pillar ATS Scoring** | `deepAnalyzeAts()` evaluates resumes using normalized weights: **45%** Keyword Density (matching against 28 technical skills & JD keywords), **35%** STAR Impact (regex extraction of `%`, `$`, latency/scale units + 15 action verbs), and **20%** Readability (presence of 4 core sections + length). |
| **Google XYZ / STAR Prompt Engineering** | Structured JSON-enforced prompts instruct Gemini to transform duties into *"Accomplished [X] as measured by [Y] by doing [Z]"* with action verbs and business outcomes. |
| **Dual-Mode Database Resilience** | `backend/config/db.js` initializes a `mysql2/promise` connection pool and auto-creates all 8 tables (`CREATE TABLE IF NOT EXISTS`). If MySQL is unreachable, it automatically switches to an in-memory `memoryStore` across all 8 collections. |
| **JWT + Optional Auth Middleware** | `verifyToken` protects strict private routes, while `optionalToken` attaches `req.user` when signed in or enables smooth anonymous/demo access when unauthenticated. |
| **In-Memory Binary Stream Parsing** | `multer.memoryStorage()` accepts up to 10 MB uploads without temp-disk clutter; `pdf-parse` (`PDFParse`) extracts text directly from the binary buffer. |
| **Browser Audio & Speech Pipelines** | Combines `SpeechRecognition` (continuous STT), `AudioContext`/`AnalyserNode` (real-time FFT frequency averaging for equalizer bars), and `speechSynthesis` (Chromium `cancel()` + `resume()` safety wrapper + voice selection). |
| **Componentized SPA & Per-Module Theming** | React Router v6 SPA (`vercel.json` rewrites) with centralized CSS variables (`#AABBD3`, `#849BB8`, `#526A89`, `#17283F`, `#0B172B`, `#168BFF`, `#37D5FF`, `#7655FF`), layered radial/linear gradients, glassmorphism, and unique accent themes per module. |

---

## 🛠️ Tech Stack

- **Frontend:** React `18.3.1`, React Router DOM `6.28.0`, Vite `6.0.3`, `lucide-react` `0.469.0`, Font Awesome `6.7.2`, custom CSS3
- **Backend:** Node.js (ES Modules), Express `5.1.0`, `cors` `2.8.5`, `dotenv` `18.0.9`, `body-parser` `2.2.0`
- **File Upload & Parsing:** `multer` `2.5.0`, `pdf-parse` `2.4.5`
- **Database:** MySQL (`mysql2` `3.15.2` connection pool) + automatic In-Memory fallback store
- **Authentication & Security:** `jsonwebtoken` `9.0.3` (7-day JWT), `bcryptjs` `3.0.2` (salt rounds: 10)
- **AI & External APIs:**
  - Google Gemini API (`gemini-2.5-flash` / `gemini-2.0-flash` via `generativelanguage.googleapis.com/v1beta`)
  - GitHub Public REST API (`api.github.com/users/:username` & `/repos`)
  - Browser Web Speech API (`SpeechRecognition`, `speechSynthesis`) & Web Audio API (`AudioContext`, `AnalyserNode`)
- **Deployment Config:** Vite dev proxy (`/api`, `/login`, `/register` → `http://localhost:5000`) & `vercel.json` SPA rewrites

---

## 📊 Verified Project Metrics

- **Frontend Page Components:** **10** (`Home`, `AtsResume`, `ResumeBuilder`, `MockInterview`, `PortfolioInterface`, `CareerRoadmap`, `AiOutreach`, `SelfIntro`, `Dashboard`, `Login`) + global floating `CareerCopilot` component
- **Client Routes:** **11** routes configured in `src/App.jsx`
- **Backend API Endpoints:** **38** `/api/*` endpoints across 10 route modules + `/api/health` (**40** total HTTP route handlers including legacy `/login` and `/register` aliases)
- **Database Tables:** **8** MySQL tables (with **8** matching in-memory fallback collections)
- **Built-In Interview Bank:** **15** technical & behavioral questions across **5** domains (`frontend`, `backend`, `fullstack`, `ai_cloud`, `hr`)
- **Built-In Templates & Presets:** **4** roadmap presets, **3** pitch templates, **3** outreach formats, **3** portfolio themes, **28** tracked tech skills, **15** STAR action verbs

---

## 🗄️ Database Schema (8 Tables)

Auto-provisioned in `backend/config/db.js` (`smartcareer` database):

1. `users` — Account credentials (`id`, `name`, `email`, `password` hash, `role`, `created_at`)
2. `resumes` — Saved resume JSON documents linked to `users(id)` (`id`, `user_id`, `title`, `resume_data`, timestamps)
3. `ats_scans` — ATS evaluation scores, target role, matched/missing keywords, and tips
4. `interview_sessions` — Completed mock interview domains, scores, evaluated answers JSON, and feedback
5. `portfolios` — Published developer portfolios keyed by unique `username` and `user_id`
6. `portfolio_messages` — Live Recruiter Inbox messages (`portfolio_username`, `recruiter_name`, `recruiter_email`, `message`, `is_read`, `created_at`)
7. `self_intros` — Saved elevator pitch scripts and role titles
8. `job_applications` — Job tracker pipeline entries (`company`, `role`, `status`, `salary`, `job_url`, `notes`, timestamps)

---

## 📡 API Reference (38 Endpoints)

| Module | Method & Path | Description |
| :--- | :--- | :--- |
| **Health** | `GET /api/health` | Server status, DB mode, AI engine status, and active endpoints |
| **Auth** | `POST /api/auth/register` *(alias `/register`)* | Register new user with bcrypt password hash & JWT |
| | `POST /api/auth/login` *(alias `/login`)* | Authenticate user & issue 7-day JWT token |
| | `GET /api/auth/profile` | Retrieve authenticated user profile (`verifyToken`) |
| **ATS** | `POST /api/ats/analyze` | Analyze uploaded PDF/DOC/DOCX/TXT or raw resume text against JD |
| | `POST /api/ats/enhance-bullet` | Rewrite a bullet point using STAR / Google XYZ formula |
| | `GET /api/ats/history` | Fetch recent ATS scan history |
| **Resumes** | `POST /api/resumes` | Save a new resume JSON document |
| | `GET /api/resumes` | List saved resumes for current user |
| | `GET /api/resumes/:id` | Get a specific resume by ID |
| | `PUT /api/resumes/:id` | Update an existing saved resume |
| | `DELETE /api/resumes/:id` | Delete a saved resume |
| **Interview** | `GET /api/interview/questions?domain=...` | Retrieve track-specific interview questions |
| | `POST /api/interview/evaluate-step` | Analyze single answer + generate follow-up question + speech metrics |
| | `POST /api/interview/evaluate` | Evaluate full interview round and persist session score |
| | `GET /api/interview/history` | Retrieve recent mock interview sessions |
| **Portfolio** | `POST /api/portfolio/save` | Publish/update portfolio and generate public `/portfolio/:username` URL |
| | `GET /api/portfolio/me` | Get authenticated/current user's portfolio |
| | `GET /api/portfolio/public/:username` | Fetch public portfolio data by username |
| | `GET /api/portfolio/sync-github/:githubUsername` | Import profile, avatar, languages, and top 6 repos from GitHub API |
| | `POST /api/portfolio/contact/:username` | Submit recruiter inquiry to Live Recruiter Inbox |
| | `GET /api/portfolio/messages` | List messages in Live Recruiter Inbox |
| | `PATCH /api/portfolio/messages/:id/read` | Mark an inbox message as read |
| | `DELETE /api/portfolio/messages/:id` | Delete an inbox message |
| **Roadmap** | `GET /api/roadmap/presets` | Get 4 popular career transition presets |
| | `POST /api/roadmap/generate` | Generate 3-phase transition roadmap (`currentRole` → `targetRole`) |
| **Outreach** | `POST /api/outreach/generate` | Generate Cold Email, LinkedIn Note, or Cover Letter |
| **Self Intro** | `GET /api/self-intro/templates` | List available elevator pitch templates |
| | `POST /api/self-intro/generate` | Generate formatted pitch with word count & duration |
| | `POST /api/self-intro/save` | Save pitch script to database |
| | `GET /api/self-intro/saved` | Retrieve saved introduction scripts |
| **Dashboard** | `GET /api/dashboard/summary` | Aggregated career metrics, AI status, and recent activity |
| | `GET /api/dashboard/jobs` | List tracked job applications |
| | `POST /api/dashboard/jobs` | Add a new job application to pipeline |
| | `PATCH /api/dashboard/jobs/:id` | Update job application status or notes |
| | `DELETE /api/dashboard/jobs/:id` | Remove a job application |
| **Copilot** | `GET /api/copilot/status` | Check whether Gemini LLM or local NLP engine is active |
| | `POST /api/copilot/chat` | Context-aware AI Career Copilot chat response |

---

## 📁 Project Directory Structure

```text
smart-career/
├── backend/
│   ├── config/
│   │   └── db.js                   # MySQL pool, auto-schema (8 tables), In-Memory fallback
│   ├── controllers/
│   │   ├── atsController.js        # PDF/text parsing, ATS analysis, bullet enhancement
│   │   ├── authController.js       # Register, login, JWT generation, profile
│   │   ├── dashboardController.js  # Career analytics summary & job tracker CRUD
│   │   ├── interviewController.js  # Question bank, step/full evaluation, history
│   │   ├── outreachController.js   # Cold email, LinkedIn, cover letter controller
│   │   ├── portfolioController.js  # Portfolio save/public, GitHub sync, Recruiter Inbox
│   │   ├── resumeController.js     # Resume CRUD controller
│   │   ├── roadmapController.js    # Roadmap presets & AI generation
│   │   └── selfIntroController.js  # Pitch templates, generator, save/load
│   ├── middleware/
│   │   ├── auth.js                 # verifyToken & optionalToken JWT middleware
│   │   └── upload.js               # Multer 10MB memory upload filter (PDF/DOC/DOCX/TXT)
│   ├── routes/                     # Express routers for all 10 API modules
│   └── services/
│       └── aiService.js            # Google Gemini LLM integration + NLP heuristics fallback
├── public/                         # Brand logos, 3D hero showcase artwork, template previews
├── src/
│   ├── components/
│   │   ├── CareerCopilot.jsx       # Floating AI Career Copilot chat widget
│   │   ├── Footer.jsx              # Site footer
│   │   └── Navbar.jsx              # Responsive dropdown navigation bar
│   ├── pages/
│   │   ├── AiOutreach.jsx          # Cold Email, LinkedIn & Cover Letter generator
│   │   ├── AtsResume.jsx           # ATS Scanner, STAR bullet rewriter & scan history
│   │   ├── CareerRoadmap.jsx       # AI Roadmap generator + persistent milestone progress
│   │   ├── Dashboard.jsx           # Career Analytics & Job Application Pipeline Tracker
│   │   ├── Home.jsx                # Hero showcase & 8-suite feature launcher
│   │   ├── Login.jsx               # Sign In / Sign Up auth views
│   │   ├── MockInterview.jsx       # Voice AI interview, audio visualizer, TTS & history
│   │   ├── PortfolioInterface.jsx  # Portfolio editor, GitHub sync, live preview & inbox
│   │   ├── ResumeBuilder.jsx       # Split-screen live resume editor, PDF export & library
│   │   └── SelfIntro.jsx           # Pitch style templates, TTS playback & saved scripts
│   ├── App.jsx                     # React Router routes & global layout
│   ├── index.css                   # Reference palette variables, layered gradients & animations
│   └── main.jsx                    # React DOM entry point
├── .env.example                    # Environment template
├── package.json                    # Dependencies & npm scripts
├── server.js                       # Express server entry point (port 5000)
├── vercel.json                     # SPA routing config for Vercel
└── vite.config.js                  # Vite dev server (port 3000) + backend proxy
```

---

## ⚙️ Local Setup & Installation

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/sanjays243/Smart-Career-Development-System.git
cd Smart-Career-Development-System
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your credentials:
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=smartcareer
JWT_SECRET=your_jwt_secret_key_here

# Optional: Enables live Google Gemini 2.5 Flash responses
# Without this key, the built-in NLP heuristics engine runs automatically
GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Run Backend & Frontend Servers
Open two terminals:

**Terminal 1 — Backend API (`http://localhost:5000`):**
```bash
npm run server
```
- Health Check: `http://localhost:5000/api/health`
- *(Note: If local MySQL is not running or credentials differ, the server stays online automatically in In-Memory fallback mode.)*

**Terminal 2 — Frontend Dev Server (`http://localhost:3000`):**
```bash
npm run dev
```

### 4. Production Build
```bash
npm run build
```

---

## 👨‍💻 Ownership & Contribution Summary
- Initiated from seed commit `932e821` (`Vasanthv-cs`), and architected and built across subsequent commits by **`sanjays243`**, including:
  - Complete React + Vite migration and multi-theme visual system
  - Full Node.js/Express REST backend (`server.js` + 10 route modules + 9 controllers)
  - 8-table MySQL schema with automatic in-memory fallback
  - Google Gemini LLM integration (`aiService.js`) with local NLP heuristics engine
  - Voice AI Mock Interview (Web Speech STT/TTS + Web Audio equalizer)
  - Semantic ATS Scanner with PDF parsing & STAR bullet enhancer
  - GitHub-synced Portfolio Builder with Live Recruiter Inbox
  - Career Analytics Dashboard, Job Application Tracker, and Floating AI Career Copilot
