import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const AtsResume = () => {
  const [file, setFile] = useState(null);
  const [resumeText, setResumeText] = useState('');
  const [useTextInput, setUseTextInput] = useState(false);
  const [jobDesc, setJobDesc] = useState('');
  const [targetRole, setTargetRole] = useState('Full Stack Developer');
  const [analyzing, setAnalyzing] = useState(false);
  const [scoreResult, setScoreResult] = useState(null);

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
      alert('Failed to connect to AI bullet enhancer service.');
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
    <div style={{ padding: '40px 5%', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #1e293b 0%, #3e61ad 100%)',
        color: '#fff',
        padding: '45px 30px',
        borderRadius: '20px',
        textAlign: 'center',
        marginBottom: '40px',
        boxShadow: '0 10px 25px rgba(30, 41, 59, 0.25)'
      }}>
        <div style={{ display: 'inline-block', background: 'rgba(255,255,255,0.15)', padding: '5px 15px', borderRadius: '30px', fontSize: '0.85rem', marginBottom: '12px', fontWeight: 600 }}>
          🚀 Next-Gen Semantic ATS & STAR Bullet Optimizer
        </div>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '10px' }}>AI-Powered ATS Resume Analyzer</h1>
        <p style={{ fontSize: '1.1rem', color: '#cbd5e1', maxWidth: '750px', margin: '0 auto' }}>
          Evaluate your resume against real applicant tracking systems with multi-pillar scoring: keyword density, STAR impact metrics, and readability.
        </p>
      </div>

      {/* Main Upload & Job Description Form */}
      <div style={{
        background: '#fff',
        borderRadius: '16px',
        padding: '35px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
        marginBottom: '40px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', marginBottom: '20px', gap: '10px' }}>
          <div>
            <h2 style={{ fontSize: '1.6rem', color: '#1e293b', margin: 0 }}>Resume & Target Job Analysis</h2>
            <p style={{ color: '#64748b', fontSize: '0.95rem', margin: '5px 0 0 0' }}>
              Upload your resume document or paste raw text to inspect keyword alignment.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setUseTextInput(!useTextInput)}
            className="btn"
            style={{ background: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', padding: '8px 16px', fontSize: '0.9rem' }}
          >
            {useTextInput ? '📁 Switch to File Upload' : '📝 Switch to Text Paste'}
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px', color: '#334155' }}>
              Target Job Title / Domain
            </label>
            <input
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Full Stack Developer, React Engineer, Data Scientist"
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                fontSize: '0.95rem',
                outline: 'none'
              }}
            />
          </div>

          {!useTextInput ? (
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px', color: '#334155' }}>
                Upload Resume File (PDF, DOCX)
              </label>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => setFile(e.target.files[0])}
                style={{
                  width: '100%',
                  padding: '14px',
                  border: '2px dashed #94a3b8',
                  borderRadius: '8px',
                  background: '#f8fafc',
                  cursor: 'pointer'
                }}
              />
              {file && <span style={{ display: 'inline-block', marginTop: '6px', fontSize: '0.85rem', color: '#10b981', fontWeight: 600 }}>Selected: {file.name}</span>}
            </div>
          ) : (
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px', color: '#334155' }}>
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
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  fontSize: '0.95rem',
                  outline: 'none',
                  resize: 'vertical'
                }}
              ></textarea>
            </div>
          )}

          <div style={{ marginBottom: '25px' }}>
            <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px', color: '#334155' }}>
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
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                fontSize: '0.95rem',
                outline: 'none',
                resize: 'vertical'
              }}
            ></textarea>
          </div>

          <button
            type="submit"
            className="btn"
            disabled={analyzing}
            style={{ width: '100%', padding: '14px', fontSize: '1.1rem', fontWeight: 600 }}
          >
            {analyzing ? '⚡ Running Deep ATS Analysis...' : '🔍 Scan & Analyze Resume with AI'}
          </button>
        </form>

        {/* Results Card */}
        {scoreResult && (
          <div style={{
            marginTop: '35px',
            background: '#f8fafc',
            borderTop: `6px solid ${scoreResult.feedback.color}`,
            borderRadius: '14px',
            padding: '30px',
            boxShadow: '0 6px 20px rgba(0,0,0,0.06)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px' }}>
              <div>
                <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 700, letterSpacing: '0.5px' }}>OVERALL ATS READINESS SCORE</span>
                <div style={{ fontSize: '3.6rem', fontWeight: 800, color: scoreResult.feedback.color, lineHeight: 1.1 }}>
                  {scoreResult.score}%
                </div>
                <div style={{ fontSize: '0.9rem', color: '#64748b', marginTop: '4px' }}>
                  Document length: ~{scoreResult.wordCount} words
                </div>
              </div>
              <div style={{
                background: scoreResult.feedback.color,
                color: '#fff',
                padding: '8px 24px',
                borderRadius: '30px',
                fontWeight: 700,
                fontSize: '1.1rem',
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
              }}>
                {scoreResult.feedback.level}
              </div>
            </div>

            <p style={{ fontSize: '1.1rem', color: '#1e293b', marginTop: '20px', fontWeight: 600 }}>
              {scoreResult.feedback.text}
            </p>

            {/* 3 Pillar Score Bars */}
            {scoreResult.feedback.breakdown && (
              <div style={{ marginTop: '25px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
                <div style={{ background: '#fff', padding: '18px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#334155' }}>🎯 Keyword Match</span>
                    <span style={{ fontWeight: 700, color: '#3b82f6' }}>{scoreResult.feedback.breakdown.keywordMatch}%</span>
                  </div>
                  <div style={{ height: '8px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: `${scoreResult.feedback.breakdown.keywordMatch}%`, background: '#3b82f6', height: '100%' }}></div>
                  </div>
                </div>

                <div style={{ background: '#fff', padding: '18px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#334155' }}>📊 STAR Impact & Metrics</span>
                    <span style={{ fontWeight: 700, color: '#10b981' }}>{scoreResult.feedback.breakdown.impactAndMetrics}%</span>
                  </div>
                  <div style={{ height: '8px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: `${scoreResult.feedback.breakdown.impactAndMetrics}%`, background: '#10b981', height: '100%' }}></div>
                  </div>
                </div>

                <div style={{ background: '#fff', padding: '18px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#334155' }}>📄 ATS Readability</span>
                    <span style={{ fontWeight: 700, color: '#8b5cf6' }}>{scoreResult.feedback.breakdown.atsReadability}%</span>
                  </div>
                  <div style={{ height: '8px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: `${scoreResult.feedback.breakdown.atsReadability}%`, background: '#8b5cf6', height: '100%' }}></div>
                  </div>
                </div>
              </div>
            )}

            {/* Keyword Pills */}
            <div style={{ marginTop: '25px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
              <div style={{ background: '#fff', padding: '20px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                <h4 style={{ margin: '0 0 12px 0', color: '#10b981', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>✅</span> Matched Keywords ({scoreResult.feedback.matchedKeywords?.length || 0})
                </h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {scoreResult.feedback.matchedKeywords?.length > 0 ? (
                    scoreResult.feedback.matchedKeywords.map((kw, i) => (
                      <span key={i} style={{ background: '#dcfce7', color: '#15803d', padding: '4px 10px', borderRadius: '15px', fontSize: '0.8rem', fontWeight: 600 }}>
                        {kw}
                      </span>
                    ))
                  ) : (
                    <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>No core keywords found</span>
                  )}
                </div>
              </div>

              <div style={{ background: '#fff', padding: '20px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                <h4 style={{ margin: '0 0 12px 0', color: '#ef4444', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>⚠️</span> Missing Priority Keywords ({scoreResult.feedback.missingKeywords?.length || 0})
                </h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {scoreResult.feedback.missingKeywords?.length > 0 ? (
                    scoreResult.feedback.missingKeywords.map((kw, i) => (
                      <span key={i} style={{ background: '#fee2e2', color: '#b91c1c', padding: '4px 10px', borderRadius: '15px', fontSize: '0.8rem', fontWeight: 600 }}>
                        + {kw}
                      </span>
                    ))
                  ) : (
                    <span style={{ color: '#10b981', fontSize: '0.85rem' }}>All essential target keywords detected!</span>
                  )}
                </div>
              </div>
            </div>

            {/* Strengths & Actionable Tips */}
            <div style={{ marginTop: '20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
              <div style={{ background: '#fff', padding: '20px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                <h4 style={{ margin: '0 0 10px 0', color: '#334155', fontSize: '1rem' }}>🌟 Strong Signals Detected</h4>
                <ul style={{ margin: 0, paddingLeft: '20px', color: '#475569', fontSize: '0.9rem', lineHeight: '1.6' }}>
                  {(scoreResult.feedback.strengths || []).map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ul>
              </div>

              <div style={{ background: '#fff', padding: '20px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                <h4 style={{ margin: '0 0 10px 0', color: '#f59e0b', fontSize: '1rem' }}>💡 Optimization Checklist</h4>
                <ul style={{ margin: 0, paddingLeft: '20px', color: '#475569', fontSize: '0.9rem', lineHeight: '1.6' }}>
                  {(Array.isArray(scoreResult.feedback.tips) ? scoreResult.feedback.tips : [scoreResult.feedback.tips]).map((tip, idx) => (
                    <li key={idx}>{tip}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* NEW FEATURE: AI Resume Bullet Point Enhancer (STAR Method) */}
      <div style={{
        background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
        border: '2px solid #e2e8f0',
        borderRadius: '16px',
        padding: '35px',
        boxShadow: '0 8px 30px rgba(0,0,0,0.04)',
        marginBottom: '50px'
      }}>
        <div style={{ display: 'inline-block', background: '#e0e7ff', color: '#4338ca', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 700, marginBottom: '10px' }}>
          ✨ AI RESUME POLISHER
        </div>
        <h2 style={{ fontSize: '1.7rem', color: '#1e293b', marginBottom: '8px' }}>
          One-Click STAR Method Bullet Enhancer
        </h2>
        <p style={{ color: '#64748b', fontSize: '0.95rem', marginBottom: '20px' }}>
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
                  padding: '14px',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  fontSize: '0.95rem',
                  outline: 'none'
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
                color: '#fff',
                padding: '14px 28px',
                fontSize: '0.95rem',
                fontWeight: 600,
                borderRadius: '8px',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              {enhancing ? 'Enhancing with AI...' : '✨ Rewrite with STAR Formula'}
            </button>
          </div>
        </form>

        {enhancedResult && (
          <div style={{
            marginTop: '20px',
            background: '#f1f5f9',
            borderLeft: '5px solid #6366f1',
            borderRadius: '10px',
            padding: '22px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '10px' }}>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <span style={{ background: '#6366f1', color: '#fff', padding: '3px 10px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 600 }}>
                  Action Verb: {enhancedResult.actionVerb}
                </span>
                <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
                  {enhancedResult.formula || 'STAR Formula'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => copyToClipboard(enhancedResult.improved)}
                style={{
                  background: copied ? '#10b981' : '#334155',
                  color: '#fff',
                  border: 'none',
                  padding: '6px 14px',
                  borderRadius: '6px',
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  fontWeight: 600
                }}
              >
                {copied ? '✓ Copied!' : '📋 Copy Bullet'}
              </button>
            </div>

            <p style={{ fontSize: '1.05rem', color: '#0f172a', fontWeight: 600, margin: '8px 0 10px 0', lineHeight: '1.6' }}>
              • {enhancedResult.improved}
            </p>

            {enhancedResult.explanation && (
              <p style={{ fontSize: '0.85rem', color: '#475569', margin: 0 }}>
                💡 <em>{enhancedResult.explanation}</em>
              </p>
            )}
          </div>
        )}
      </div>

      {/* 3 Step Guide */}
      <div style={{ textAlign: 'center', marginBottom: '60px' }}>
        <h2 style={{ fontSize: '1.8rem', color: '#1e293b', marginBottom: '30px' }}>3 Easy Steps to ATS Success</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '25px' }}>
          <div style={{ background: '#fff', padding: '25px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
            <img src="/upload_11895769.png" alt="Upload" style={{ width: '70px', height: '70px', marginBottom: '15px' }} />
            <h3 style={{ fontSize: '1.2rem', color: '#1e293b' }}>1. Upload Resume</h3>
            <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '8px' }}>Select your current resume file or paste plain text.</p>
          </div>

          <div style={{ background: '#fff', padding: '25px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
            <img src="/screenshot_5217015.png" alt="Scan" style={{ width: '70px', height: '70px', marginBottom: '15px' }} />
            <h3 style={{ fontSize: '1.2rem', color: '#1e293b' }}>2. Semantic ATS Scan</h3>
            <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '8px' }}>AI algorithms score keyword density and STAR metrics.</p>
          </div>

          <div style={{ background: '#fff', padding: '25px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
            <img src="/downloadyu-removebg-preview.png" alt="Results" style={{ width: '70px', height: '70px', marginBottom: '15px' }} />
            <h3 style={{ fontSize: '1.2rem', color: '#1e293b' }}>3. Polish & Export</h3>
            <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '8px' }}>Use AI bullet rewrite tools to maximize recruiter callbacks.</p>
          </div>
        </div>
      </div>

      {/* CTA Box */}
      <div style={{
        background: '#fff',
        borderRadius: '16px',
        padding: '35px',
        textAlign: 'center',
        boxShadow: '0 4px 20px rgba(0,0,0,0.06)'
      }}>
        <h2 style={{ fontSize: '1.8rem', color: '#1e293b', marginBottom: '10px' }}>Need an ATS-Friendly Resume?</h2>
        <p style={{ color: '#64748b', marginBottom: '25px', maxWidth: '700px', margin: '0 auto 25px' }}>
          Build a clean, scanner-compatible resume using our easy interactive resume builder.
        </p>
        <Link to="/resume-builder" className="btn">
          Start Building My Resume
        </Link>
      </div>
    </div>
  );
};

export default AtsResume;
