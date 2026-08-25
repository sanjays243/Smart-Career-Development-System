import React, { useState, useEffect } from 'react';

const QUESTION_BANK = {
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
  const [activeSession, setActiveSession] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [answers, setAnswers] = useState([]);
  const [timer, setTimer] = useState(120); // 2 minutes per question
  const [isCompleted, setIsCompleted] = useState(false);

  const questions = QUESTION_BANK[domain] || QUESTION_BANK.fullstack;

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
  };

  const handleNextQuestion = () => {
    const updated = [...answers, { question: questions[currentIndex].q, answer: userAnswer || "No answer provided." }];
    setAnswers(updated);
    setUserAnswer('');
    setTimer(120);

    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setIsCompleted(true);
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
          <p style={{ color: '#64748b', marginBottom: '25px' }}>Choose a specialization to begin your 3-question mock interview session.</p>

          <select
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            style={{
              padding: '12px 20px',
              fontSize: '1rem',
              borderRadius: '8px',
              border: '2px solid #3e61ad',
              background: '#f8fafc',
              marginBottom: '30px',
              maxWidth: '350px',
              width: '100%',
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            <option value="fullstack">Full Stack Software Engineer</option>
            <option value="frontend">Frontend React Developer</option>
            <option value="backend">Backend Node & SQL Specialist</option>
          </select>

          <div>
            <button onClick={handleStart} className="btn" style={{ padding: '14px 40px', fontSize: '1.1rem' }}>
              <i className="fas fa-play" style={{ marginRight: '8px' }}></i> Start Mock Session
            </button>
          </div>
        </div>
      )}

      {activeSession && !isCompleted && (
        <div style={{ background: '#fff', padding: '35px', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
          {/* Progress header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid #e2e8f0', paddingBottom: '15px' }}>
            <span style={{ fontWeight: 700, color: '#3e61ad' }}>Question {currentIndex + 1} of {questions.length}</span>
            <span style={{
              background: timer < 30 ? '#fee2e2' : '#e0e7ff',
              color: timer < 30 ? '#ef4444' : '#3730a3',
              padding: '6px 14px',
              borderRadius: '20px',
              fontWeight: 700,
              fontSize: '0.9rem'
            }}>
              ⏱️ {Math.floor(timer / 60)}:{(timer % 60).toString().padStart(2, '0')}
            </span>
          </div>

          <h2 style={{ fontSize: '1.4rem', color: '#1e293b', lineHeight: '1.5', marginBottom: '15px' }}>
            {questions[currentIndex].q}
          </h2>

          <div style={{ background: '#f8fafc', padding: '12px 18px', borderRadius: '8px', borderLeft: '4px solid #3e61ad', marginBottom: '25px' }}>
            <strong style={{ fontSize: '0.85rem', color: '#3e61ad' }}>💡 KEY AREAS TO ADDRESS:</strong>
            <p style={{ fontSize: '0.9rem', color: '#475569', marginTop: '4px' }}>{questions[currentIndex].hint}</p>
          </div>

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
            {currentIndex + 1 === questions.length ? 'Finish Session' : 'Submit & Next Question'}
          </button>
        </div>
      )}

      {isCompleted && (
        <div style={{ background: '#fff', padding: '40px', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
          <div style={{ textAlign: 'center', marginBottom: '30px' }}>
            <span style={{ fontSize: '3rem' }}>🎉</span>
            <h2 style={{ fontSize: '1.8rem', color: '#1e293b', marginTop: '10px' }}>Session Completed!</h2>
            <p style={{ color: '#64748b' }}>Here is a summary of your responses and AI guidance.</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '30px' }}>
            {answers.map((item, idx) => (
              <div key={idx} style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <h4 style={{ color: '#1e293b', marginBottom: '8px' }}>Q{idx + 1}: {item.question}</h4>
                <p style={{ color: '#334155', fontSize: '0.95rem', background: '#fff', padding: '12px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
                  <strong>Your Answer:</strong> {item.answer}
                </p>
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
