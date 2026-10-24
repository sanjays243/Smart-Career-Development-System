import React, { useState, useEffect } from 'react';

const FALLBACK_BANK = {
  frontend: [
    { id: 1, q: "Explain Virtual DOM in React and how it improves rendering performance.", hint: "Focus on reconciliation, diffing algorithm, and batching DOM updates." },
    { id: 2, q: "What is the difference between CSS Flexbox and CSS Grid?", hint: "Flexbox is 1D (rows OR columns), Grid is 2D (rows AND columns)." },
    { id: 3, q: "How do JavaScript Promises and async/await work under the hood?", hint: "Mention event loop, microtask queue, and Promise states (pending, fulfilled, rejected)." }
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
  ]
};

const MockInterview = () => {
  const [domain, setDomain] = useState('fullstack');
  const [questions, setQuestions] = useState(FALLBACK_BANK.fullstack);
  const [activeSession, setActiveSession] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [answers, setAnswers] = useState([]);
  const [timer, setTimer] = useState(120); // 2 minutes per question
  const [isCompleted, setIsCompleted] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState(null);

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

  useEffect(() => {
    let interval = null;
    if (activeSession && !isCompleted && timer > 0) {
      interval = setInterval(() => setTimer((t) => t - 1), 1000);
    } else if (timer === 0 && activeSession && !isCompleted) {
      handleNextQuestion();
    }
    return () => clearInterval(interval);
  }, [activeSession, isCompleted, timer]);

  const handleStart = () => {
    setActiveSession(true);
    setCurrentIndex(0);
    setAnswers([]);
    setUserAnswer('');
    setTimer(120);
    setIsCompleted(false);
    setEvaluationResult(null);
  };

  const handleNextQuestion = () => {
    const currentQ = questions[currentIndex];
    const updated = [
      ...answers,
      {
        questionId: currentQ.id,
        question: currentQ.q,
        answer: userAnswer || "No answer provided."
      }
    ];
    setAnswers(updated);
    setUserAnswer('');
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

  return (
    <div style={{ padding: '40px 5%', maxWidth: '1000px', margin: '0 auto' }}>
      {/* Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
        color: '#fff',
        padding: '35px',
        borderRadius: '20px',
        textAlign: 'center',
        marginBottom: '40px',
        boxShadow: '0 10px 25px rgba(16, 185, 129, 0.2)'
      }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '10px' }}>AI Mock Interview Platform</h1>
        <p style={{ fontSize: '1.1rem', color: '#ecfdf5' }}>
          Practice real technical interview questions with timed sessions and instant AI evaluation.
        </p>
      </div>

      {!activeSession && !isCompleted && (
        <div style={{ background: '#fff', padding: '40px', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.06)', textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.6rem', color: '#1e293b', marginBottom: '15px' }}>Select Your Tech Track</h2>
          <p style={{ color: '#64748b', marginBottom: '25px' }}>Choose a specialization to begin your technical interview session.</p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '15px', flexWrap: 'wrap', marginBottom: '30px' }}>
            {['fullstack', 'frontend', 'backend', 'hr'].map((track) => (
              <button
                key={track}
                onClick={() => setDomain(track)}
                style={{
                  padding: '12px 24px',
                  borderRadius: '10px',
                  border: domain === track ? '2px solid #10b981' : '1px solid #cbd5e1',
                  background: domain === track ? '#ecfdf5' : '#fff',
                  color: domain === track ? '#065f46' : '#475569',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textTransform: 'capitalize'
                }}
              >
                {track} Track
              </button>
            ))}
          </div>

          <button onClick={handleStart} className="btn" style={{ padding: '12px 36px', fontSize: '1.1rem' }}>
            Start Timed Interview
          </button>
        </div>
      )}

      {activeSession && !isCompleted && questions[currentIndex] && (
        <div style={{ background: '#fff', padding: '40px', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#64748b' }}>
              Question {currentIndex + 1} of {questions.length} ({domain.toUpperCase()})
            </span>
            <span style={{
              background: timer < 30 ? '#fee2e2' : '#f1f5f9',
              color: timer < 30 ? '#ef4444' : '#334155',
              padding: '6px 14px',
              borderRadius: '20px',
              fontWeight: 700,
              fontSize: '0.95rem'
            }}>
              ⏱️ {Math.floor(timer / 60)}:{timer % 60 < 10 ? `0${timer % 60}` : timer % 60}
            </span>
          </div>

          <h3 style={{ fontSize: '1.4rem', color: '#1e293b', marginBottom: '15px', lineHeight: 1.4 }}>
            {questions[currentIndex].q}
          </h3>

          {questions[currentIndex].hint && (
            <div style={{ background: '#f8fafc', padding: '12px 16px', borderRadius: '8px', borderLeft: '4px solid #3b82f6', marginBottom: '20px', fontSize: '0.9rem', color: '#475569' }}>
              💡 <strong>Interviewer Hint:</strong> {questions[currentIndex].hint}
            </div>
          )}

          <textarea
            rows="6"
            value={userAnswer}
            onChange={(e) => setUserAnswer(e.target.value)}
            placeholder="Type your response here..."
            style={{
              width: '100%',
              padding: '14px',
              border: '1px solid #cbd5e1',
              borderRadius: '8px',
              fontSize: '0.95rem',
              outline: 'none',
              marginBottom: '25px',
              resize: 'vertical'
            }}
          ></textarea>

          <button onClick={handleNextQuestion} className="btn" style={{ width: '100%', padding: '14px', fontSize: '1.05rem' }}>
            {currentIndex + 1 === questions.length ? 'Finish & Evaluate Answers' : 'Submit & Next Question'}
          </button>
        </div>
      )}

      {isCompleted && (
        <div style={{ background: '#fff', padding: '40px', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
          <div style={{ textAlign: 'center', marginBottom: '30px' }}>
            <span style={{ fontSize: '3rem' }}>🎉</span>
            <h2 style={{ fontSize: '1.8rem', color: '#1e293b', marginTop: '10px' }}>Interview Completed!</h2>
            {evaluating ? (
              <p style={{ color: '#059669', fontWeight: 600, marginTop: '8px' }}>
                Analyzing your responses and calculating performance metrics...
              </p>
            ) : (
              <p style={{ color: '#64748b' }}>Here is your comprehensive AI evaluation and feedback.</p>
            )}
          </div>

          {evaluationResult && (
            <div style={{
              background: '#f0fdf4',
              border: '1px solid #bbf7d0',
              padding: '24px',
              borderRadius: '12px',
              marginBottom: '30px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#16a34a' }}>
                {evaluationResult.overallScore}%
              </div>
              <div style={{ fontSize: '1.1rem', fontWeight: 600, color: '#166534', marginTop: '4px' }}>
                Overall Score
              </div>
              <p style={{ color: '#15803d', marginTop: '8px', maxWidth: '700px', margin: '8px auto 0' }}>
                {evaluationResult.summary}
              </p>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '30px' }}>
            {(evaluationResult?.results || answers).map((item, idx) => (
              <div key={idx} style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <h4 style={{ color: '#1e293b', margin: 0 }}>Q{idx + 1}: {item.question}</h4>
                  {item.score !== undefined && (
                    <span style={{
                      background: item.score >= 75 ? '#dcfce7' : item.score >= 50 ? '#fef3c7' : '#fee2e2',
                      color: item.score >= 75 ? '#166534' : item.score >= 50 ? '#92400e' : '#991b1b',
                      padding: '4px 10px',
                      borderRadius: '12px',
                      fontWeight: 700,
                      fontSize: '0.85rem'
                    }}>
                      Score: {item.score}%
                    </span>
                  )}
                </div>

                <p style={{ color: '#334155', fontSize: '0.95rem', background: '#fff', padding: '12px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
                  <strong>Your Answer:</strong> {item.userAnswer || item.answer}
                </p>

                {item.feedback && (
                  <p style={{ fontSize: '0.9rem', color: '#475569', marginTop: '8px' }}>
                    💡 <strong>AI Feedback:</strong> {item.feedback}
                  </p>
                )}

                {item.matchedKeywords && item.matchedKeywords.length > 0 && (
                  <div style={{ marginTop: '8px', fontSize: '0.85rem', color: '#16a34a' }}>
                    ✅ <strong>Covered concepts:</strong> {item.matchedKeywords.join(', ')}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center' }}>
            <button onClick={handleStart} className="btn">
              <i className="fas fa-redo" style={{ marginRight: '8px' }}></i> Retake Interview
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MockInterview;
