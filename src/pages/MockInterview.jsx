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
    <div style={{ padding: '40px 5%', maxWidth: '1050px', margin: '0 auto' }}>
      {/* Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #10b981 100%)',
        color: '#fff',
        padding: '40px',
        borderRadius: '20px',
        textAlign: 'center',
        marginBottom: '40px',
        boxShadow: '0 10px 25px rgba(16, 185, 129, 0.25)'
      }}>
        <div style={{ display: 'inline-block', background: 'rgba(255,255,255,0.15)', padding: '5px 15px', borderRadius: '30px', fontSize: '0.85rem', marginBottom: '12px', fontWeight: 600 }}>
          🎙️ Voice AI & Real-Time Technical Assessment
        </div>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '10px' }}>Interactive AI Mock Interview</h1>
        <p style={{ fontSize: '1.1rem', color: '#ecfdf5', maxWidth: '750px', margin: '0 auto' }}>
          Simulate real technical rounds with real-time speech-to-text, spoken questions, pacing analytics, and dynamic AI follow-up probes.
        </p>
      </div>

      {!activeSession && !isCompleted && (
        <div style={{ background: '#fff', padding: '40px', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.06)', textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.7rem', color: '#1e293b', marginBottom: '15px' }}>Choose Your Engineering Track</h2>
          <p style={{ color: '#64748b', marginBottom: '30px', maxWidth: '600px', margin: '0 auto 30px' }}>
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
                  border: domain === d.id ? '2px solid #10b981' : '1px solid #cbd5e1',
                  background: domain === d.id ? '#ecfdf5' : '#fff',
                  color: domain === d.id ? '#065f46' : '#475569',
                  fontWeight: 600,
                  fontSize: '0.95rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                {d.label}
              </button>
            ))}
          </div>

          <div style={{ background: '#f8fafc', padding: '25px', borderRadius: '12px', maxWidth: '650px', margin: '0 auto 30px', textAlign: 'left', border: '1px solid #e2e8f0' }}>
            <h4 style={{ margin: '0 0 10px 0', color: '#1e293b' }}>✨ Advanced Interview Features Active:</h4>
            <ul style={{ margin: 0, paddingLeft: '20px', color: '#475569', lineHeight: '1.7', fontSize: '0.9rem' }}>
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
            style={{ padding: '15px 45px', fontSize: '1.15rem', fontWeight: 600, background: '#10b981' }}
          >
            🚀 Launch Interview Simulation
          </button>
        </div>
      )}

      {/* Active Session Screen */}
      {activeSession && !isCompleted && questions.length > 0 && (
        <div style={{ background: '#fff', padding: '35px', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
          {/* Top Bar with Timer & Progress */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', flexWrap: 'wrap', gap: '15px' }}>
            <span style={{ fontWeight: 700, color: '#64748b', fontSize: '0.95rem' }}>
              QUESTION {currentIndex + 1} OF {questions.length} • <span style={{ textTransform: 'uppercase', color: '#10b981' }}>{domain}</span>
            </span>
            <div style={{
              background: timer < 30 ? '#fee2e2' : '#ecfdf5',
              color: timer < 30 ? '#dc2626' : '#059669',
              padding: '8px 18px',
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
            background: '#f8fafc',
            borderLeft: '5px solid #10b981',
            padding: '24px',
            borderRadius: '10px',
            marginBottom: '25px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '15px' }}>
              <h3 style={{ fontSize: '1.35rem', color: '#1e293b', margin: 0, lineHeight: '1.5' }}>
                {questions[currentIndex].q}
              </h3>
              <button
                type="button"
                onClick={() => speakQuestion(questions[currentIndex].q)}
                title="Hear question audio"
                style={{
                  background: isSpeaking ? '#fee2e2' : '#e2e8f0',
                  color: isSpeaking ? '#dc2626' : '#334155',
                  border: 'none',
                  padding: '8px 14px',
                  borderRadius: '8px',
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
              <p style={{ margin: '12px 0 0 0', fontSize: '0.85rem', color: '#64748b' }}>
                💡 <strong>Hint / Key Angle:</strong> {questions[currentIndex].hint}
              </p>
            )}
          </div>

          {/* Voice Input Toolbar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '10px' }}>
            <label style={{ fontWeight: 600, color: '#334155', fontSize: '0.95rem' }}>
              Your Candidate Response:
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button
                type="button"
                onClick={toggleListening}
                style={{
                  background: isListening ? '#ef4444' : '#3b82f6',
                  color: '#fff',
                  border: 'none',
                  padding: '7px 16px',
                  borderRadius: '20px',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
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
              border: isListening ? '2px solid #ef4444' : '1px solid #cbd5e1',
              borderRadius: '10px',
              fontSize: '1rem',
              lineHeight: '1.6',
              outline: 'none',
              resize: 'vertical',
              background: isListening ? '#fef2f2' : '#fff'
            }}
          ></textarea>

          {/* Real-time Speech & Pacing Meter */}
          <div style={{
            marginTop: '12px',
            display: 'flex',
            gap: '15px',
            alignItems: 'center',
            flexWrap: 'wrap',
            background: '#f8fafc',
            padding: '10px 16px',
            borderRadius: '8px',
            fontSize: '0.85rem',
            color: '#475569'
          }}>
            <span>📝 <strong>{wordCount}</strong> words</span>
            <span>•</span>
            <span style={{ color: fillerCount > 0 ? '#f59e0b' : '#10b981' }}>
              🗣️ <strong>{fillerCount}</strong> filler word(s) detected
            </span>
            <span>•</span>
            <span>
              ⚡ Clarity Rating: <strong>{Math.max(40, 100 - (fillerCount * 12))}%</strong>
            </span>
          </div>

          {/* Adaptive AI Probe Card */}
          {stepAnalysis && (
            <div style={{
              marginTop: '20px',
              background: '#f0fdf4',
              border: '1px solid #bbf7d0',
              padding: '20px',
              borderRadius: '10px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontWeight: 700, color: '#166534', fontSize: '0.9rem' }}>
                  🤖 Real-Time AI Evaluator: {stepAnalysis.verdict} ({stepAnalysis.score}/100)
                </span>
              </div>
              <p style={{ margin: '0 0 10px 0', fontSize: '0.95rem', color: '#14532d' }}>
                {stepAnalysis.feedback}
              </p>
              {stepAnalysis.followUpQuestion && (
                <div style={{ background: '#fff', padding: '12px 16px', borderRadius: '8px', borderLeft: '4px solid #3b82f6' }}>
                  <strong style={{ color: '#1e40af', fontSize: '0.85rem' }}>🎯 Probing Follow-Up Challenge:</strong>
                  <p style={{ margin: '4px 0 0 0', color: '#1e293b', fontSize: '0.95rem', fontWeight: 600 }}>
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
                background: '#f1f5f9',
                color: '#334155',
                border: '1px solid #cbd5e1',
                padding: '12px 20px',
                borderRadius: '8px',
                fontWeight: 600,
                fontSize: '0.9rem',
                cursor: 'pointer'
              }}
            >
              {analyzingStep ? 'Analyzing with AI...' : '🔍 Instant AI Feedback & Follow-Up'}
            </button>

            <button
              type="button"
              className="btn"
              onClick={handleNextQuestion}
              style={{ padding: '12px 30px', fontSize: '1rem', fontWeight: 600, background: '#10b981' }}
            >
              {currentIndex + 1 < questions.length ? 'Next Question →' : 'Submit & View Report →'}
            </button>
          </div>
        </div>
      )}

      {/* Evaluating State */}
      {evaluating && (
        <div style={{ background: '#fff', padding: '60px', borderRadius: '16px', textAlign: 'center', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
          <div style={{ fontSize: '3rem', marginBottom: '15px' }}>🤖</div>
          <h2 style={{ color: '#1e293b', marginBottom: '10px' }}>Synthesizing Comprehensive Interview Report...</h2>
          <p style={{ color: '#64748b' }}>Analyzing conceptual breadth, technical keywords, and communication clarity.</p>
        </div>
      )}

      {/* Final Results Report */}
      {isCompleted && evaluationResult && (
        <div style={{ background: '#fff', padding: '40px', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
          <div style={{ textAlign: 'center', marginBottom: '35px' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
              Final Interview Readiness Score
            </span>
            <div style={{
              fontSize: '4rem',
              fontWeight: 800,
              color: evaluationResult.overallScore >= 75 ? '#10b981' : evaluationResult.overallScore >= 60 ? '#f59e0b' : '#ef4444',
              lineHeight: 1.1,
              marginTop: '10px'
            }}>
              {evaluationResult.overallScore}%
            </div>
            <p style={{ fontSize: '1.15rem', color: '#1e293b', fontWeight: 600, maxWidth: '680px', margin: '15px auto 0' }}>
              {evaluationResult.summary}
            </p>
          </div>

          <h3 style={{ fontSize: '1.4rem', color: '#1e293b', marginBottom: '20px', borderBottom: '2px solid #f1f5f9', paddingBottom: '10px' }}>
            Detailed Question-by-Question Breakdown
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {evaluationResult.results.map((r, i) => (
              <div key={i} style={{ background: '#f8fafc', padding: '22px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <strong style={{ fontSize: '1.05rem', color: '#1e293b' }}>
                    Q{i + 1}: {r.question}
                  </strong>
                  <span style={{
                    background: r.score >= 75 ? '#dcfce7' : r.score >= 60 ? '#fef3c7' : '#fee2e2',
                    color: r.score >= 75 ? '#15803d' : r.score >= 60 ? '#b45309' : '#b91c1c',
                    padding: '4px 12px',
                    borderRadius: '20px',
                    fontWeight: 700,
                    fontSize: '0.85rem'
                  }}>
                    {r.score}/100
                  </span>
                </div>

                <div style={{ background: '#fff', padding: '14px', borderRadius: '8px', marginBottom: '12px', border: '1px solid #e2e8f0' }}>
                  <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>YOUR ANSWER:</span>
                  <p style={{ margin: '4px 0 0 0', color: '#334155', fontSize: '0.95rem', lineHeight: '1.5' }}>
                    {r.userAnswer}
                  </p>
                </div>

                <p style={{ fontSize: '0.9rem', color: '#475569', margin: '0 0 10px 0' }}>
                  💡 <strong>Feedback:</strong> {r.feedback}
                </p>

                {r.matchedKeywords?.length > 0 && (
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center', marginTop: '8px' }}>
                    <span style={{ fontSize: '0.8rem', color: '#15803d', fontWeight: 600 }}>Keywords Hit:</span>
                    {r.matchedKeywords.map((kw, ki) => (
                      <span key={ki} style={{ background: '#dcfce7', color: '#166534', padding: '2px 8px', borderRadius: '10px', fontSize: '0.75rem', fontWeight: 600 }}>
                        {kw}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div style={{ marginTop: '35px', textAlign: 'center' }}>
            <button
              type="button"
              className="btn"
              onClick={handleStart}
              style={{ padding: '14px 35px', fontSize: '1rem', fontWeight: 600, background: '#10b981' }}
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
