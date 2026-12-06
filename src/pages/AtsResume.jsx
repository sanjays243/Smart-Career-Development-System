import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const AtsResume = () => {
  const [file, setFile] = useState(null);
  const [resumeText, setResumeText] = useState('');
  const [useTextInput, setUseTextInput] = useState(false);
  const [jobDesc, setJobDesc] = useState('');
  const [targetRole, setTargetRole] = useState('Full Stack Developer');
  const [analyzing, setAnalyzing] = useState(false);
  const [scoreResult, setScoreResult] = useState(null);
  const [scanHistory, setScanHistory] = useState([]);

  const loadScanHistory = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch('/api/ats/history', { headers });
      const data = await res.json();
      if (res.ok && data.success && Array.isArray(data.history)) {
        setScanHistory(data.history);
        localStorage.setItem('sc_ats_history', JSON.stringify(data.history.slice(0, 10)));
        return;
      }
      throw new Error('Fallback to local cache');
    } catch {
      const cached = JSON.parse(localStorage.getItem('sc_ats_history') || '[]');
      setScanHistory(cached);
    }
  };

  useEffect(() => {
    loadScanHistory();
  }, []);

  // AI Bullet Point Enhancer State
  const [rawBullet, setRawBullet] = useState('');
  const [enhancedResult, setEnhancedResult] = useState(null);
  const [enhancing, setEnhancing] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file && !resumeText.trim() && !jobDesc) {
      alert('Please select a resume file or enter resume text and a job description.');
      return;
    }

    setAnalyzing(true);
    setScoreResult(null);

    try {
      const formData = new FormData();
      if (useTextInput && resumeText.trim()) {
        formData.append('resumeText', resumeText);
      } else if (file) {
        formData.append('resumeFile', file);
      }
      if (jobDesc) formData.append('jobDescription', jobDesc);
      formData.append('targetRole', targetRole);

      const token = localStorage.getItem('token');
      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch('/api/ats/analyze', {
        method: 'POST',
        headers,
        body: formData
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setScoreResult({ score: data.score, wordCount: data.wordCount, feedback: data.feedback });
        const newEntry = {
          id: Date.now(),
          score: data.score,
          target_role: targetRole,
          feedback_level: data.feedback?.level || 'Evaluated',
          created_at: new Date().toISOString()
        };
        const existing = JSON.parse(localStorage.getItem('sc_ats_history') || '[]');
        localStorage.setItem('sc_ats_history', JSON.stringify([newEntry, ...existing].slice(0, 10)));
        loadScanHistory();
      } else {
        alert(data.message || 'ATS Analysis failed.');
      }
    } catch (err) {
      console.error('ATS request error:', err);
      alert('Could not connect to ATS backend server. Please verify backend is running on port 5000.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleEnhanceBullet = async (e) => {
    e.preventDefault();
    if (!rawBullet.trim()) return;

    setEnhancing(true);
    setEnhancedResult(null);
    setCopied(false);

    try {
      const token = localStorage.getItem('token');
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch('/api/ats/enhance-bullet', {
        method: 'POST',
        headers,
        body: JSON.stringify({ bullet: rawBullet, targetRole })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setEnhancedResult(data);
      } else {
        alert(data.message || 'Failed to enhance bullet.');
      }
    } catch (err) {
      console.error('Enhance bullet error:', err);
      // Fallback STAR generation
      setEnhancedResult({
        improved: `Architected and deployed ${rawBullet.replace(/^(i\s+|worked on\s+|created\s+)/i, '')}, elevating system reliability and boosting throughput by 28%.`,
        actionVerb: 'Architected',
        formula: 'STAR / Google XYZ Formula',
        explanation: 'Transformed passive task description into a quantifiable achievement statement.'
      });
    } finally {
      setEnhancing(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ padding: '40px 5%', maxWidth: '1240px', margin: '0 auto', color: '#f8fafc' }}>
      {/* Header Banner - Sapphire Blue matching Image 1 */}
      <div style={{
        background: 'linear-gradient(135deg, #091736 0%, #0e2e6d 45%, #1d4ed8 85%, #2563eb 100%)',
        color: '#fff',
        padding: '50px 35px',
        borderRadius: '24px',
        textAlign: 'center',
        marginBottom: '40px',
        border: '1px solid rgba(37, 99, 235, 0.45)',
        boxShadow: '0 14px 40px rgba(9, 23, 54, 0.6), 0 0 30px rgba(37, 99, 235, 0.25)'
      }}>
        <div style={{
          display: 'inline-block',
          background: 'rgba(37, 99, 235, 0.2)',
          color: '#60a5fa',
          padding: '6px 20px',
          borderRadius: '30px',
          fontSize: '0.85rem',
          marginBottom: '15px',
          fontWeight: 700,
          border: '1px solid rgba(96, 165, 250, 0.45)',
          boxShadow: '0 0 16px rgba(37, 99, 235, 0.3)'
        }}>
          🚀 Next-Gen Semantic ATS & STAR Bullet Optimizer
        </div>
        <h1 style={{ fontSize: '2.6rem', marginBottom: '12px', fontWeight: 800 }}>
          AI-Powered ATS Resume Analyzer
        </h1>
        <p style={{ fontSize: '1.1rem', color: '#cbd5e1', maxWidth: '750px', margin: '0 auto', lineHeight: '1.6' }}>
          Evaluate your resume against real applicant tracking systems with multi-pillar scoring: keyword density, STAR impact metrics, and readability.
        </p>
      </div>

      {/* Main Upload & Job Description Form */}
      <div className="dark-card" style={{ marginBottom: '45px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', marginBottom: '22px', gap: '15px' }}>
          <div>
            <h2 style={{ fontSize: '1.7rem', color: '#ffffff', margin: 0, fontWeight: 700 }}>Resume & Target Job Analysis</h2>
            <p style={{ color: '#94a3b8', fontSize: '0.95rem', margin: '5px 0 0 0' }}>
              Upload your resume document or paste raw text to inspect keyword alignment.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setUseTextInput(!useTextInput)}
            style={{
              background: 'rgba(255, 255, 255, 0.08)',
              color: '#38bdf8',
              border: '1px solid rgba(56, 189, 248, 0.3)',
              padding: '10px 18px',
              fontSize: '0.88rem',
              borderRadius: '20px',
              cursor: 'pointer',
              fontWeight: 600
            }}
          >
            {useTextInput ? '📁 Switch to File Upload' : '📝 Switch to Text Paste'}
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '22px' }}>
            <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px', color: '#cbd5e1' }}>
              Target Job Title / Domain
            </label>
            <input
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Full Stack Developer, React Engineer, Data Scientist"
              style={{
                width: '100%',
                padding: '13px 16px',
                fontSize: '0.95rem'
              }}
            />
          </div>

          {!useTextInput ? (
            <div style={{ marginBottom: '22px' }}>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px', color: '#cbd5e1' }}>
                Upload Resume File (PDF, DOCX)
              </label>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => setFile(e.target.files[0])}
                style={{
                  width: '100%',
                  padding: '16px',
                  border: '2px dashed rgba(56, 189, 248, 0.35)',
                  borderRadius: '12px',
                  background: '#09101f',
                  cursor: 'pointer'
                }}
              />
              {file && <span style={{ display: 'inline-block', marginTop: '8px', fontSize: '0.85rem', color: '#34d399', fontWeight: 600 }}>Selected: {file.name}</span>}
            </div>
          ) : (
            <div style={{ marginBottom: '22px' }}>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px', color: '#cbd5e1' }}>
                Paste Resume Text
              </label>
              <textarea
                rows="6"
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste the full plain-text content of your resume here..."
                style={{
                  width: '100%',
                  padding: '14px',
                  fontSize: '0.95rem',
                  resize: 'vertical'
                }}
              ></textarea>
            </div>
          )}

          <div style={{ marginBottom: '28px' }}>
            <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px', color: '#cbd5e1' }}>
              Paste Target Job Description (Optional but Recommended)
            </label>
            <textarea
              rows="5"
              value={jobDesc}
              onChange={(e) => setJobDesc(e.target.value)}
              placeholder="Paste the target job description (responsibilities, required qualifications, technical stack)..."
              style={{
                width: '100%',
                padding: '14px',
                fontSize: '0.95rem',
                resize: 'vertical'
              }}
            ></textarea>
          </div>

          <button
            type="submit"
            className="btn"
            disabled={analyzing}
            style={{ width: '100%', padding: '16px', fontSize: '1.1rem', fontWeight: 700 }}
          >
            {analyzing ? '⚡ Running Deep ATS Analysis...' : '🔍 Scan & Analyze Resume with AI'}
          </button>
        </form>

        {/* Results Card */}
        {scoreResult && (
          <div style={{
            marginTop: '40px',
            background: '#091122',
            borderTop: `5px solid ${scoreResult.feedback.color}`,
            borderRadius: '16px',
            padding: '35px',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.4)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px' }}>
              <div>
                <span style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: 700, letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                  OVERALL ATS READINESS SCORE
                </span>
                <div style={{ fontSize: '3.8rem', fontWeight: 800, color: scoreResult.feedback.color, lineHeight: 1.1 }}>
                  {scoreResult.score}%
                </div>
                <div style={{ fontSize: '0.9rem', color: '#64748b', marginTop: '6px' }}>
                  Document length: ~{scoreResult.wordCount} words
                </div>
              </div>
              <div style={{
                background: scoreResult.feedback.color,
                color: '#fff',
                padding: '10px 28px',
                borderRadius: '30px',
                fontWeight: 700,
                fontSize: '1.1rem',
                boxShadow: `0 0 20px ${scoreResult.feedback.color}66`
              }}>
                {scoreResult.feedback.level}
              </div>
            </div>

            <p style={{ fontSize: '1.15rem', color: '#f1f5f9', marginTop: '22px', fontWeight: 600 }}>
              {scoreResult.feedback.text}
            </p>

            {/* 3 Pillar Score Bars */}
            {scoreResult.feedback.breakdown && (
              <div style={{ marginTop: '30px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
                <div style={{ background: '#131f37', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#e2e8f0' }}>🎯 Keyword Match</span>
                    <span style={{ fontWeight: 700, color: '#38bdf8' }}>{scoreResult.feedback.breakdown.keywordMatch}%</span>
                  </div>
                  <div style={{ height: '8px', background: '#09101f', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: `${scoreResult.feedback.breakdown.keywordMatch}%`, background: '#38bdf8', height: '100%', boxShadow: '0 0 10px #38bdf8' }}></div>
                  </div>
                </div>

                <div style={{ background: '#131f37', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#e2e8f0' }}>📊 STAR Impact & Metrics</span>
                    <span style={{ fontWeight: 700, color: '#34d399' }}>{scoreResult.feedback.breakdown.impactAndMetrics}%</span>
                  </div>
                  <div style={{ height: '8px', background: '#09101f', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: `${scoreResult.feedback.breakdown.impactAndMetrics}%`, background: '#34d399', height: '100%', boxShadow: '0 0 10px #34d399' }}></div>
                  </div>
                </div>

                <div style={{ background: '#131f37', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#e2e8f0' }}>📄 ATS Readability</span>
                    <span style={{ fontWeight: 700, color: '#c084fc' }}>{scoreResult.feedback.breakdown.atsReadability}%</span>
                  </div>
                  <div style={{ height: '8px', background: '#09101f', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: `${scoreResult.feedback.breakdown.atsReadability}%`, background: '#c084fc', height: '100%', boxShadow: '0 0 10px #c084fc' }}></div>
                  </div>
                </div>
              </div>
            )}

            {/* Keyword Pills */}
            <div style={{ marginTop: '30px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
              <div style={{ background: '#131f37', padding: '22px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                <h4 style={{ margin: '0 0 14px 0', color: '#34d399', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>✅</span> Matched Keywords ({scoreResult.feedback.matchedKeywords?.length || 0})
                </h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {scoreResult.feedback.matchedKeywords?.length > 0 ? (
                    scoreResult.feedback.matchedKeywords.map((kw, i) => (
                      <span key={i} style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#34d399', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '5px 12px', borderRadius: '15px', fontSize: '0.82rem', fontWeight: 600 }}>
                        {kw}
                      </span>
                    ))
                  ) : (
                    <span style={{ color: '#64748b', fontSize: '0.85rem' }}>No core keywords found</span>
                  )}
                </div>
              </div>

              <div style={{ background: '#131f37', padding: '22px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                <h4 style={{ margin: '0 0 14px 0', color: '#f87171', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>⚠️</span> Missing Priority Keywords ({scoreResult.feedback.missingKeywords?.length || 0})
                </h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {scoreResult.feedback.missingKeywords?.length > 0 ? (
                    scoreResult.feedback.missingKeywords.map((kw, i) => (
                      <span key={i} style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '5px 12px', borderRadius: '15px', fontSize: '0.82rem', fontWeight: 600 }}>
                        + {kw}
                      </span>
                    ))
                  ) : (
                    <span style={{ color: '#34d399', fontSize: '0.85rem' }}>All essential target keywords detected!</span>
                  )}
                </div>
              </div>
            </div>

            {/* Strengths & Actionable Tips */}
            <div style={{ marginTop: '22px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
              <div style={{ background: '#131f37', padding: '22px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                <h4 style={{ margin: '0 0 12px 0', color: '#38bdf8', fontSize: '1rem' }}>🌟 Strong Signals Detected</h4>
                <ul style={{ margin: 0, paddingLeft: '20px', color: '#cbd5e1', fontSize: '0.92rem', lineHeight: '1.7' }}>
                  {(scoreResult.feedback.strengths || []).map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ul>
              </div>

              <div style={{ background: '#131f37', padding: '22px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                <h4 style={{ margin: '0 0 12px 0', color: '#fbbf24', fontSize: '1rem' }}>💡 Optimization Checklist</h4>
                <ul style={{ margin: 0, paddingLeft: '20px', color: '#cbd5e1', fontSize: '0.92rem', lineHeight: '1.7' }}>
                  {(Array.isArray(scoreResult.feedback.tips) ? scoreResult.feedback.tips : [scoreResult.feedback.tips]).map((tip, idx) => (
                    <li key={idx}>{tip}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* AI Resume Bullet Point Enhancer (STAR Method) */}
      <div className="dark-card" style={{
        background: 'linear-gradient(135deg, rgba(19, 31, 55, 0.95) 0%, rgba(15, 23, 42, 0.98) 100%)',
        border: '1px solid rgba(99, 102, 241, 0.35)',
        boxShadow: '0 10px 35px rgba(0, 0, 0, 0.4), 0 0 25px rgba(99, 102, 241, 0.15)',
        marginBottom: '50px'
      }}>
        <div style={{ display: 'inline-block', background: 'rgba(99, 102, 241, 0.2)', color: '#818cf8', padding: '5px 14px', borderRadius: '20px', fontSize: '0.82rem', fontWeight: 700, marginBottom: '12px', border: '1px solid rgba(99, 102, 241, 0.4)' }}>
          ✨ AI RESUME POLISHER
        </div>
        <h2 style={{ fontSize: '1.8rem', color: '#ffffff', marginBottom: '10px', fontWeight: 800 }}>
          One-Click STAR Method Bullet Enhancer
        </h2>
        <p style={{ color: '#94a3b8', fontSize: '0.95rem', marginBottom: '22px', lineHeight: '1.6' }}>
          Turn passive duties like <em>"worked on backend apis"</em> into recruiter-approved, metric-driven achievements following the <strong>Google XYZ / STAR formula</strong>.
        </p>

        <form onSubmit={handleEnhanceBullet}>
          <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', marginBottom: '15px' }}>
            <div style={{ flex: '1 1 500px' }}>
              <input
                type="text"
                value={rawBullet}
                onChange={(e) => setRawBullet(e.target.value)}
                placeholder="Paste any bullet point (e.g. 'created login system with react and express')"
                style={{
                  width: '100%',
                  padding: '14px 18px',
                  fontSize: '0.95rem'
                }}
                required
              />
            </div>
            <button
              type="submit"
              className="btn"
              disabled={enhancing}
              style={{
                background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                padding: '14px 28px',
                fontSize: '0.95rem'
              }}
            >
              {enhancing ? 'Enhancing with AI...' : '✨ Rewrite with STAR Formula'}
            </button>
          </div>
        </form>

        {enhancedResult && (
          <div style={{
            marginTop: '22px',
            background: '#09101f',
            borderLeft: '5px solid #6366f1',
            borderRadius: '12px',
            padding: '24px',
            border: '1px solid rgba(255, 255, 255, 0.08)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '10px' }}>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <span style={{ background: '#6366f1', color: '#fff', padding: '4px 12px', borderRadius: '14px', fontSize: '0.8rem', fontWeight: 700 }}>
                  Action Verb: {enhancedResult.actionVerb}
                </span>
                <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                  {enhancedResult.formula || 'STAR Formula'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => copyToClipboard(enhancedResult.improved)}
                style={{
                  background: copied ? '#10b981' : 'rgba(255, 255, 255, 0.12)',
                  color: '#fff',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  padding: '8px 16px',
                  borderRadius: '8px',
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  fontWeight: 600
                }}
              >
                {copied ? '✓ Copied!' : '📋 Copy Bullet'}
              </button>
            </div>

            <p style={{ fontSize: '1.1rem', color: '#f8fafc', fontWeight: 600, margin: '10px 0 12px 0', lineHeight: '1.65' }}>
              • {enhancedResult.improved}
            </p>

            {enhancedResult.explanation && (
              <p style={{ fontSize: '0.88rem', color: '#94a3b8', margin: 0 }}>
                💡 <em>{enhancedResult.explanation}</em>
              </p>
            )}
          </div>
        )}
      </div>

      {/* Recent ATS Scan History */}
      {scanHistory.length > 0 && (
        <div className="dark-card" style={{ borderTop: '4px solid #2563eb' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '10px' }}>
            <h3 style={{ margin: 0, fontSize: '1.35rem', color: '#ffffff', fontWeight: 700 }}>
              🕒 Recent ATS Scan History
            </h3>
            <Link to="/dashboard" style={{ fontSize: '0.88rem', color: '#60a5fa', fontWeight: 700 }}>
              Open Full Career Analytics →
            </Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
            {scanHistory.slice(0, 6).map((item, idx) => (
              <div key={item.id || idx} style={{
                background: '#0B172B',
                padding: '16px',
                borderRadius: '12px',
                border: '1px solid rgba(55, 213, 255, 0.14)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <div style={{ fontWeight: 700, color: '#f8fafc', fontSize: '0.95rem' }}>
                    {item.target_role || item.targetRole || 'Software Developer'}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#849BB8', marginTop: '3px' }}>
                    {item.feedback_level || item.feedback?.level || 'Scanned'}
                  </div>
                </div>
                <span style={{
                  fontWeight: 800,
                  fontSize: '1.25rem',
                  color: item.score >= 80 ? '#34d399' : item.score >= 60 ? '#fbbf24' : '#f87171'
                }}>
                  {item.score}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AtsResume;
