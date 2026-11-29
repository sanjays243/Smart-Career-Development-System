import React, { useState, useEffect, useRef } from 'react';

const FALLBACK_BANK = {
  frontend: [
    { id: 1, q: "Explain Virtual DOM in React and how it improves rendering performance.", hint: "Focus on reconciliation, diffing algorithm, and batching DOM updates." },
    { id: 2, q: "What is the difference between CSS Flexbox and CSS Grid?", hint: "Flexbox is 1D (rows OR columns), Grid is 2D (rows AND columns)." },
    { id: 3, q: "How do JavaScript Promises and async/await work under the hood?", hint: "Mention event loop, microtask queue, and Promise states." }
  ],
  backend: [
    { id: 1, q: "Compare SQL relational databases vs NoSQL databases. When would you use MongoDB over MySQL?", hint: "Relational ACID compliance vs Schema-less document scale." },
    { id: 2, q: "How does JWT authentication work and how do you securely store access tokens?", hint: "Token structure (Header.Payload.Signature), HttpOnly cookies vs localStorage." },
    { id: 3, q: "Explain database indexing and how it speeds up query execution.", hint: "B-Tree structures, index trade-offs on WRITE operations." }
  ],
  fullstack: [
    { id: 1, q: "Walk me through how a RESTful API request travels from client to server and back.", hint: "DNS resolution, HTTP request headers, Express middleware, DB query, JSON response." },
    { id: 2, q: "What strategies do you use to optimize web application performance?", hint: "Code splitting, lazy loading, caching, CDN, image optimization, DB query indexing." },
    { id: 3, q: "How do CORS policies work and how do you configure them in Node/Express?", hint: "Access-Control-Allow-Origin header, preflight OPTIONS requests." }
  ],
  ai_cloud: [
    { id: 1, q: "What is the difference between supervised, unsupervised, and reinforcement learning?", hint: "Labeled data vs clusters/patterns vs agents & reward functions." },
    { id: 2, q: "Explain what Docker containerization is and how it differs from a Virtual Machine.", hint: "Shared OS kernel vs full hypervisor virtualization." }
  ],
  hr: [
    { id: 1, q: "Tell me about a difficult technical challenge you faced and how you overcame it.", hint: "Use the STAR method: Situation, Task, Action, Result." },
    { id: 2, q: "Where do you see yourself professionally in the next 3 to 5 years?", hint: "Highlight leadership, architectural growth, and domain mastery." }
  ]
};

const MockInterview = () => {
  const [domain, setDomain] = useState('fullstack');
  const [questions, setQuestions] = useState(FALLBACK_BANK.fullstack);
  const [activeSession, setActiveSession] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [answers, setAnswers] = useState([]);
  const [timer, setTimer] = useState(120);
  const [isCompleted, setIsCompleted] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState(null);

  // Advanced Voice AI State
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [stepAnalysis, setStepAnalysis] = useState(null);
  const [analyzingStep, setAnalyzingStep] = useState(false);
  const recognitionRef = useRef(null);

  // Check Web Speech API support
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      setSpeechSupported(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript + ' ';
        }
        setUserAnswer(transcript);
      };

      recognition.onerror = (event) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  // Fetch questions from backend
  useEffect(() => {
    fetch(`/api/interview/questions?domain=${domain}`)
      .then(res => res.json())
      .then(data => {
        if (data.success && data.questions && data.questions.length > 0) {
          setQuestions(data.questions);
        } else {
          setQuestions(FALLBACK_BANK[domain] || FALLBACK_BANK.fullstack);
        }
      })
      .catch(() => {
        setQuestions(FALLBACK_BANK[domain] || FALLBACK_BANK.fullstack);
      });
  }, [domain]);

  // Timer countdown
  useEffect(() => {
    let interval = null;
    if (activeSession && !isCompleted && timer > 0) {
      interval = setInterval(() => setTimer((t) => t - 1), 1000);
    } else if (timer === 0 && activeSession && !isCompleted) {
      handleNextQuestion();
    }
    return () => clearInterval(interval);
  }, [activeSession, isCompleted, timer]);

  // Toggle voice recognition
  const toggleListening = () => {
    if (!speechSupported || !recognitionRef.current) {
      alert('Speech recognition is not supported in this browser. Please use Chrome or Edge.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.warn('Speech start error:', err);
      }
    }
  };

  // Speak question out loud (TTS)
  const speakQuestion = (text) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (isSpeaking) {
      setIsSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleStart = () => {
    setActiveSession(true);
    setCurrentIndex(0);
    setAnswers([]);
    setUserAnswer('');
    setTimer(120);
    setIsCompleted(false);
    setEvaluationResult(null);
    setStepAnalysis(null);
  };

  // Real-time AI evaluation probe before advancing
  const handleAnalyzeCurrentStep = async () => {
    if (!userAnswer.trim()) {
      alert('Please provide an answer (by typing or speaking) before probing.');
      return;
    }

    setAnalyzingStep(true);
    try {
      const currentQ = questions[currentIndex];
      const res = await fetch('/api/interview/evaluate-step', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: currentQ.q,
          answer: userAnswer,
          domain
        })
      });

      const data = await res.json();
      if (data.success) {
        setStepAnalysis(data);
      }
    } catch (err) {
      console.error('Step analysis failed:', err);
    } finally {
      setAnalyzingStep(false);
    }
  };

  const handleNextQuestion = () => {
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    setIsSpeaking(false);

    const currentQ = questions[currentIndex];
    const updated = [
      ...answers,
      {
        questionId: currentQ.id,
        question: currentQ.q,
        answer: userAnswer || "No answer provided.",
        followUp: stepAnalysis?.followUpQuestion || null
      }
    ];
    setAnswers(updated);
    setUserAnswer('');
    setStepAnalysis(null);
    setTimer(120);

    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(currentIndex + 1);
    } else {
      finishInterview(updated);
    }
  };

  const finishInterview = async (finalAnswers) => {
    setIsCompleted(true);
    setActiveSession(false);
    setEvaluating(true);

    try {
      const token = localStorage.getItem('token');
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch('/api/interview/evaluate', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          domain,
          answers: finalAnswers
        })
      });

      const data = await res.json();
      if (data.success) {
        setEvaluationResult(data);
      }
    } catch (err) {
      console.error('Evaluation request error:', err);
    } finally {
      setEvaluating(false);
    }
  };

  // Calculate live filler count and WPM
  const words = userAnswer.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const fillers = ['um', 'uh', 'like', 'actually', 'basically', 'you know'];
  const fillerCount = fillers.reduce((acc, f) => {
    const reg = new RegExp(`\\b${f}\\b`, 'gi');
    const matches = userAnswer.match(reg);
    return acc + (matches ? matches.length : 0);
  }, 0);

  return (
    <div style={{ padding: '40px 5%', maxWidth: '1100px', margin: '0 auto', color: '#f8fafc' }}>
      {/* Banner */}
      <div style={{
        background: 'radial-gradient(circle at 80% 30%, rgba(22, 139, 255, 0.22) 0%, rgba(55, 213, 255, 0.12) 40%, transparent 65%), linear-gradient(135deg, rgba(82, 106, 137, 0.25) 0%, rgba(23, 40, 63, 0.85) 60%, var(--color-midnight-navy) 100%)',
        color: '#fff',
        padding: '50px 35px',
        borderRadius: '24px',
        textAlign: 'center',
        marginBottom: '40px',
        border: '1px solid rgba(55, 213, 255, 0.25)',
        boxShadow: '0 10px 30px rgba(11, 23, 43, 0.4), 0 0 25px rgba(22, 139, 255, 0.12)'
      }}>
        <div style={{
          display: 'inline-block',
          background: 'rgba(22, 139, 255, 0.15)',
          color: '#37D5FF',
          padding: '6px 20px',
          borderRadius: '30px',
          fontSize: '0.85rem',
          marginBottom: '15px',
          fontWeight: 700,
          border: '1px solid rgba(55, 213, 255, 0.35)',
          boxShadow: '0 0 16px rgba(55, 213, 255, 0.2)'
        }}>
          🎙️ Voice AI & Real-Time Technical Assessment
        </div>
        <h1 style={{ fontSize: '2.6rem', marginBottom: '12px', fontWeight: 800 }}>
          Interactive AI Mock Interview
        </h1>
        <p style={{ fontSize: '1.1rem', color: '#cbd5e1', maxWidth: '750px', margin: '0 auto', lineHeight: '1.6' }}>
          Simulate real technical rounds with real-time speech-to-text, spoken questions, pacing analytics, and dynamic AI follow-up probes.
        </p>
      </div>

      {!activeSession && !isCompleted && (
        <div className="dark-card" style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.8rem', color: '#ffffff', marginBottom: '15px', fontWeight: 700 }}>Choose Your Engineering Track</h2>
          <p style={{ color: '#94a3b8', marginBottom: '30px', maxWidth: '600px', margin: '0 auto 30px', fontSize: '1rem' }}>
            Select the domain you want to practice. The AI interviewer will simulate real hiring rounds.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '15px', flexWrap: 'wrap', marginBottom: '35px' }}>
            {[
              { id: 'fullstack', label: '🌐 Full Stack Engineering' },
              { id: 'frontend', label: '⚛️ Frontend (React/Web)' },
              { id: 'backend', label: '⚙️ Backend & Systems' },
              { id: 'ai_cloud', label: '☁️ AI & Cloud DevOps' },
              { id: 'hr', label: '👔 Behavioral & Leadership' }
            ].map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDomain(d.id)}
                style={{
                  padding: '12px 24px',
                  borderRadius: '30px',
                  border: domain === d.id ? '2px solid #34d399' : '1px solid rgba(255, 255, 255, 0.12)',
                  background: domain === d.id ? 'rgba(16, 185, 129, 0.2)' : '#09101f',
                  color: domain === d.id ? '#34d399' : '#94a3b8',
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  cursor: 'pointer',
                  boxShadow: domain === d.id ? '0 0 20px rgba(16, 185, 129, 0.35)' : 'none',
                  transition: 'all 0.2s ease'
                }}
              >
                {d.label}
              </button>
            ))}
          </div>

          <div style={{ background: '#09101f', padding: '25px', borderRadius: '14px', maxWidth: '650px', margin: '0 auto 32px', textAlign: 'left', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
            <h4 style={{ margin: '0 0 12px 0', color: '#38bdf8', fontSize: '1.05rem', fontWeight: 700 }}>✨ Advanced Interview Features Active:</h4>
            <ul style={{ margin: 0, paddingLeft: '20px', color: '#cbd5e1', lineHeight: '1.8', fontSize: '0.92rem' }}>
              <li><strong>🎙️ Speech-to-Text:</strong> Answer via voice or keyboard naturally.</li>
              <li><strong>🔊 AI Question Voice:</strong> Click to hear the interviewer speak the questions.</li>
              <li><strong>⏱️ Pacing & Filler Analytics:</strong> Detects speech speed (WPM) and filler words.</li>
              <li><strong>🤖 Adaptive Follow-up Probes:</strong> Generates follow-up questions tailored to your answer.</li>
            </ul>
          </div>

          <button
            type="button"
            className="btn"
            onClick={handleStart}
            style={{ padding: '16px 50px', fontSize: '1.15rem', fontWeight: 700, background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', boxShadow: '0 0 25px rgba(16, 185, 129, 0.5)' }}
          >
            🚀 Launch Interview Simulation
          </button>
        </div>
      )}

      {/* Active Session Screen */}
      {activeSession && !isCompleted && questions.length > 0 && (
        <div className="dark-card">
          {/* Top Bar with Timer & Progress */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', flexWrap: 'wrap', gap: '15px' }}>
            <span style={{ fontWeight: 700, color: '#94a3b8', fontSize: '0.95rem' }}>
              QUESTION {currentIndex + 1} OF {questions.length} • <span style={{ textTransform: 'uppercase', color: '#34d399' }}>{domain}</span>
            </span>
            <div style={{
              background: timer < 30 ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.2)',
              color: timer < 30 ? '#f87171' : '#34d399',
              border: `1px solid ${timer < 30 ? '#f87171' : '#34d399'}`,
              padding: '8px 20px',
              borderRadius: '25px',
              fontWeight: 700,
              fontSize: '1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <span>⏱️</span> {Math.floor(timer / 60)}:{(timer % 60).toString().padStart(2, '0')} remaining
            </div>
          </div>

          {/* Question Box with Speaker */}
          <div style={{
            background: '#09101f',
            borderLeft: '5px solid #10b981',
            padding: '26px',
            borderRadius: '12px',
            marginBottom: '25px',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderLeftWidth: '5px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '15px' }}>
              <h3 style={{ fontSize: '1.4rem', color: '#ffffff', margin: 0, lineHeight: '1.5', fontWeight: 700 }}>
                {questions[currentIndex].q}
              </h3>
              <button
                type="button"
                onClick={() => speakQuestion(questions[currentIndex].q)}
                title="Hear question audio"
                style={{
                  background: isSpeaking ? 'rgba(239, 68, 68, 0.2)' : 'rgba(255, 255, 255, 0.1)',
                  color: isSpeaking ? '#f87171' : '#38bdf8',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  padding: '8px 16px',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  whiteSpace: 'nowrap'
                }}
              >
                {isSpeaking ? '⏹️ Stop' : '🔊 Hear'}
              </button>
            </div>
            {questions[currentIndex].hint && (
              <p style={{ margin: '14px 0 0 0', fontSize: '0.88rem', color: '#94a3b8' }}>
                💡 <strong style={{ color: '#38bdf8' }}>Key Angle:</strong> {questions[currentIndex].hint}
              </p>
            )}
          </div>

          {/* Voice Input Toolbar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '10px' }}>
            <label style={{ fontWeight: 600, color: '#cbd5e1', fontSize: '0.95rem' }}>
              Your Candidate Response:
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button
                type="button"
                onClick={toggleListening}
                style={{
                  background: isListening ? '#ef4444' : '#2563eb',
                  color: '#fff',
                  border: 'none',
                  padding: '9px 20px',
                  borderRadius: '25px',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: isListening ? '0 0 20px rgba(239, 68, 68, 0.6)' : '0 0 15px rgba(37, 99, 235, 0.4)'
                }}
              >
                <span>{isListening ? '🔴 Recording (Click to Stop)' : '🎙️ Answer with Voice'}</span>
              </button>
            </div>
          </div>

          <textarea
            rows="7"
            value={userAnswer}
            onChange={(e) => setUserAnswer(e.target.value)}
            placeholder="Type your answer, or click 'Answer with Voice' to speak aloud..."
            style={{
              width: '100%',
              padding: '16px',
              fontSize: '1rem',
              lineHeight: '1.6',
              resize: 'vertical'
            }}
          ></textarea>

          {/* Real-time Speech & Pacing Meter */}
          <div style={{
            marginTop: '14px',
            display: 'flex',
            gap: '15px',
            alignItems: 'center',
            flexWrap: 'wrap',
            background: '#09101f',
            padding: '12px 18px',
            borderRadius: '10px',
            fontSize: '0.88rem',
            color: '#94a3b8',
            border: '1px solid rgba(255, 255, 255, 0.08)'
          }}>
            <span>📝 <strong style={{ color: '#fff' }}>{wordCount}</strong> words</span>
            <span>•</span>
            <span style={{ color: fillerCount > 0 ? '#fbbf24' : '#34d399' }}>
              🗣️ <strong>{fillerCount}</strong> filler word(s) detected
            </span>
            <span>•</span>
            <span>
              ⚡ Clarity Rating: <strong style={{ color: '#38bdf8' }}>{Math.max(40, 100 - (fillerCount * 12))}%</strong>
            </span>
          </div>

          {/* Adaptive AI Probe Card */}
          {stepAnalysis && (
            <div style={{
              marginTop: '22px',
              background: 'rgba(16, 185, 129, 0.12)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              padding: '22px',
              borderRadius: '12px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ fontWeight: 700, color: '#34d399', fontSize: '0.95rem' }}>
                  🤖 Real-Time AI Evaluator: {stepAnalysis.verdict} ({stepAnalysis.score}/100)
                </span>
              </div>
              <p style={{ margin: '0 0 12px 0', fontSize: '0.95rem', color: '#e2e8f0' }}>
                {stepAnalysis.feedback}
              </p>
              {stepAnalysis.followUpQuestion && (
                <div style={{ background: '#09101f', padding: '14px 18px', borderRadius: '10px', borderLeft: '4px solid #38bdf8' }}>
                  <strong style={{ color: '#38bdf8', fontSize: '0.88rem' }}>🎯 Probing Follow-Up Challenge:</strong>
                  <p style={{ margin: '4px 0 0 0', color: '#f8fafc', fontSize: '1rem', fontWeight: 600 }}>
                    "{stepAnalysis.followUpQuestion}"
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Actions */}
          <div style={{ marginTop: '25px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
            <button
              type="button"
              onClick={handleAnalyzeCurrentStep}
              disabled={analyzingStep || !userAnswer.trim()}
              style={{
                background: 'rgba(255, 255, 255, 0.08)',
                color: '#38bdf8',
                border: '1px solid rgba(56, 189, 248, 0.3)',
                padding: '12px 22px',
                borderRadius: '10px',
                fontWeight: 600,
                fontSize: '0.92rem',
                cursor: 'pointer'
              }}
            >
              {analyzingStep ? 'Analyzing with AI...' : '🔍 Instant AI Feedback & Follow-Up'}
            </button>

            <button
              type="button"
              className="btn"
              onClick={handleNextQuestion}
              style={{ padding: '12px 32px', fontSize: '1rem', fontWeight: 700, background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}
            >
              {currentIndex + 1 < questions.length ? 'Next Question →' : 'Submit & View Report →'}
            </button>
          </div>
        </div>
      )}
      {/* Evaluating State */}
      {evaluating && (
        <div className="dark-card" style={{ padding: '60px', textAlign: 'center', border: '1px solid rgba(56, 189, 248, 0.3)' }}>
          <div style={{ fontSize: '3.5rem', marginBottom: '20px', animation: 'pulse 2s infinite' }}>🤖</div>
          <h2 style={{ color: '#ffffff', marginBottom: '12px', fontWeight: 800 }}>Synthesizing Comprehensive Interview Report...</h2>
          <p style={{ color: '#94a3b8', fontSize: '1.05rem', maxWidth: '600px', margin: '0 auto' }}>
            Analyzing conceptual breadth, technical keywords, pacing, and communication clarity against industry benchmarks.
          </p>
        </div>
      )}

      {/* Final Results Report */}
      {isCompleted && evaluationResult && (
        <div className="dark-card" style={{ border: '1px solid rgba(16, 185, 129, 0.3)' }}>
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>
              Final Interview Readiness Score
            </span>
            <div style={{
              fontSize: '4.5rem',
              fontWeight: 800,
              color: evaluationResult.overallScore >= 75 ? '#34d399' : evaluationResult.overallScore >= 60 ? '#fbbf24' : '#f87171',
              lineHeight: 1.1,
              marginTop: '10px',
              textShadow: evaluationResult.overallScore >= 75 ? '0 0 30px rgba(52, 211, 153, 0.4)' : 'none'
            }}>
              {evaluationResult.overallScore}%
            </div>
            <p style={{ fontSize: '1.2rem', color: '#f8fafc', fontWeight: 600, maxWidth: '680px', margin: '18px auto 0', lineHeight: '1.6' }}>
              {evaluationResult.summary}
            </p>
          </div>

          <h3 style={{ fontSize: '1.4rem', color: '#ffffff', marginBottom: '25px', borderBottom: '1px solid rgba(255, 255, 255, 0.12)', paddingBottom: '12px', fontWeight: 700 }}>
            Detailed Question-by-Question Breakdown
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            {evaluationResult.results.map((r, i) => (
              <div key={i} style={{ background: '#09101f', padding: '24px', borderRadius: '14px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
                  <strong style={{ fontSize: '1.1rem', color: '#ffffff' }}>
                    Q{i + 1}: {r.question}
                  </strong>
                  <span style={{
                    background: r.score >= 75 ? 'rgba(16, 185, 129, 0.2)' : r.score >= 60 ? 'rgba(245, 158, 11, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                    color: r.score >= 75 ? '#34d399' : r.score >= 60 ? '#fbbf24' : '#f87171',
                    border: `1px solid ${r.score >= 75 ? 'rgba(16, 185, 129, 0.4)' : r.score >= 60 ? 'rgba(245, 158, 11, 0.4)' : 'rgba(239, 68, 68, 0.4)'}`,
                    padding: '4px 14px',
                    borderRadius: '20px',
                    fontWeight: 700,
                    fontSize: '0.88rem'
                  }}>
                    {r.score}/100
                  </span>
                </div>

                <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '16px', borderRadius: '10px', marginBottom: '14px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                  <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 700, letterSpacing: '0.5px' }}>YOUR CANDIDATE ANSWER:</span>
                  <p style={{ margin: '6px 0 0 0', color: '#e2e8f0', fontSize: '0.96rem', lineHeight: '1.6' }}>
                    {r.userAnswer}
                  </p>
                </div>

                <p style={{ fontSize: '0.92rem', color: '#cbd5e1', margin: '0 0 12px 0', lineHeight: '1.6' }}>
                  💡 <strong style={{ color: '#38bdf8' }}>AI Evaluation Feedback:</strong> {r.feedback}
                </p>

                {r.matchedKeywords?.length > 0 && (
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center', marginTop: '10px' }}>
                    <span style={{ fontSize: '0.8rem', color: '#34d399', fontWeight: 700 }}>Keywords Hit:</span>
                    {r.matchedKeywords.map((kw, ki) => (
                      <span key={ki} style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#34d399', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '3px 10px', borderRadius: '12px', fontSize: '0.78rem', fontWeight: 600 }}>
                        {kw}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div style={{ marginTop: '40px', textAlign: 'center' }}>
            <button
              type="button"
              className="btn"
              onClick={handleStart}
              style={{ padding: '14px 40px', fontSize: '1.05rem', fontWeight: 700, background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', boxShadow: '0 0 25px rgba(16, 185, 129, 0.4)' }}
            >
              🔄 Start Another Practice Round
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MockInterview;
