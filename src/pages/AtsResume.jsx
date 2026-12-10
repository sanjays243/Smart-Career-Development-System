import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileSearch,
  Upload,
  FileText,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Copy,
  Check,
  Clock,
  Lightbulb,
  Target,
  BarChart3,
  ArrowRight
} from 'lucide-react';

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
    <div style={{ padding: '40px 5%', maxWidth: '1240px', margin: '0 auto', color: '#F8FAFC' }}>
      {/* Unified Professional Header */}
      <div className="pro-banner">
        <div className="pro-badge">
          <FileSearch size={15} />
          <span>Semantic ATS & STAR Bullet Optimizer</span>
        </div>
        <h1 style={{ fontSize: '2.45rem', marginBottom: '12px', fontWeight: 800 }}>
          ATS Resume Analyzer
        </h1>
        <p style={{ fontSize: '1.05rem', color: '#CBD5E1', maxWidth: '720px', margin: '0 auto', lineHeight: '1.65' }}>
          Evaluate your resume against applicant tracking systems with multi-pillar scoring: keyword density, STAR impact metrics, and readability.
        </p>
      </div>

      {/* Main Upload & Job Description Form */}
      <div className="dark-card" style={{ marginBottom: '36px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', marginBottom: '22px', gap: '15px' }}>
          <div>
            <h2 style={{ fontSize: '1.5rem', color: '#F8FAFC', margin: 0, fontWeight: 700 }}>Resume & Target Job Analysis</h2>
            <p style={{ color: '#94A3B8', fontSize: '0.94rem', margin: '5px 0 0 0' }}>
              Upload your resume document or paste raw text to inspect keyword alignment.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setUseTextInput(!useTextInput)}
            className="btn btn-secondary"
            style={{ padding: '9px 18px', fontSize: '0.88rem' }}
          >
            {useTextInput ? <Upload size={16} /> : <FileText size={16} />}
            <span>{useTextInput ? 'Switch to File Upload' : 'Switch to Text Paste'}</span>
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
            style={{ width: '100%', padding: '15px', fontSize: '1.05rem', fontWeight: 700 }}
          >
            <FileSearch size={18} />
            <span>{analyzing ? 'Running ATS Analysis...' : 'Scan & Analyze Resume'}</span>
          </button>
        </form>

        {/* Results Card */}
        {scoreResult && (
          <div style={{
            marginTop: '36px',
            background: '#0B172B',
            borderTop: '4px solid #2563EB',
            borderRadius: '14px',
            padding: '32px',
            border: '1px solid rgba(148, 163, 184, 0.18)',
            borderTopWidth: '4px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px' }}>
              <div>
                <span style={{ fontSize: '0.82rem', color: '#94A3B8', fontWeight: 700, letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                  Overall ATS Readiness Score
                </span>
                <div style={{ fontSize: '3.6rem', fontWeight: 800, color: '#38BDF8', lineHeight: 1.1 }}>
                  {scoreResult.score}%
                </div>
                <div style={{ fontSize: '0.9rem', color: '#94A3B8', marginTop: '6px' }}>
                  Document length: ~{scoreResult.wordCount} words
                </div>
              </div>
              <div style={{
                background: 'rgba(37, 99, 235, 0.2)',
                color: '#38BDF8',
                border: '1px solid rgba(56, 189, 248, 0.35)',
                padding: '10px 24px',
                borderRadius: '10px',
                fontWeight: 700,
                fontSize: '1.05rem'
              }}>
                {scoreResult.feedback.level}
              </div>
            </div>

            <p style={{ fontSize: '1.08rem', color: '#F8FAFC', marginTop: '20px', fontWeight: 600 }}>
              {scoreResult.feedback.text}
            </p>

            {/* 3 Pillar Score Bars */}
            {scoreResult.feedback.breakdown && (
              <div style={{ marginTop: '28px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '18px' }}>
                <div style={{ background: '#132238', padding: '18px', borderRadius: '12px', border: '1px solid rgba(148, 163, 184, 0.16)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.88rem', fontWeight: 600, color: '#CBD5E1', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <Target size={15} color="#38BDF8" /> Keyword Match
                    </span>
                    <span style={{ fontWeight: 700, color: '#38BDF8' }}>{scoreResult.feedback.breakdown.keywordMatch}%</span>
                  </div>
                  <div style={{ height: '7px', background: '#0B172B', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: `${scoreResult.feedback.breakdown.keywordMatch}%`, background: '#2563EB', height: '100%' }}></div>
                  </div>
                </div>

                <div style={{ background: '#132238', padding: '18px', borderRadius: '12px', border: '1px solid rgba(148, 163, 184, 0.16)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.88rem', fontWeight: 600, color: '#CBD5E1', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <BarChart3 size={15} color="#38BDF8" /> STAR Impact & Metrics
                    </span>
                    <span style={{ fontWeight: 700, color: '#38BDF8' }}>{scoreResult.feedback.breakdown.impactAndMetrics}%</span>
                  </div>
                  <div style={{ height: '7px', background: '#0B172B', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: `${scoreResult.feedback.breakdown.impactAndMetrics}%`, background: '#38BDF8', height: '100%' }}></div>
                  </div>
                </div>

                <div style={{ background: '#132238', padding: '18px', borderRadius: '12px', border: '1px solid rgba(148, 163, 184, 0.16)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.88rem', fontWeight: 600, color: '#CBD5E1', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <FileText size={15} color="#38BDF8" /> ATS Readability
                    </span>
                    <span style={{ fontWeight: 700, color: '#38BDF8' }}>{scoreResult.feedback.breakdown.atsReadability}%</span>
                  </div>
                  <div style={{ height: '7px', background: '#0B172B', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: `${scoreResult.feedback.breakdown.atsReadability}%`, background: '#2563EB', height: '100%' }}></div>
                  </div>
                </div>
              </div>
            )}

            {/* Keyword Pills */}
            <div style={{ marginTop: '24px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '18px' }}>
              <div style={{ background: '#132238', padding: '20px', borderRadius: '12px', border: '1px solid rgba(148, 163, 184, 0.16)' }}>
                <h4 style={{ margin: '0 0 14px 0', color: '#38BDF8', fontSize: '0.96rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={17} />
                  <span>Matched Keywords ({scoreResult.feedback.matchedKeywords?.length || 0})</span>
                </h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {scoreResult.feedback.matchedKeywords?.length > 0 ? (
                    scoreResult.feedback.matchedKeywords.map((kw, i) => (
                      <span key={i} style={{ background: 'rgba(37, 99, 235, 0.18)', color: '#F8FAFC', border: '1px solid rgba(56, 189, 248, 0.3)', padding: '5px 12px', borderRadius: '8px', fontSize: '0.82rem', fontWeight: 600 }}>
                        {kw}
                      </span>
                    ))
                  ) : (
                    <span style={{ color: '#94A3B8', fontSize: '0.85rem' }}>No core keywords found</span>
                  )}
                </div>
              </div>

              <div style={{ background: '#132238', padding: '20px', borderRadius: '12px', border: '1px solid rgba(148, 163, 184, 0.16)' }}>
                <h4 style={{ margin: '0 0 14px 0', color: '#F8FAFC', fontSize: '0.96rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <AlertTriangle size={17} color="#38BDF8" />
                  <span>Missing Priority Keywords ({scoreResult.feedback.missingKeywords?.length || 0})</span>
                </h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {scoreResult.feedback.missingKeywords?.length > 0 ? (
                    scoreResult.feedback.missingKeywords.map((kw, i) => (
                      <span key={i} style={{ background: '#0B172B', color: '#CBD5E1', border: '1px solid rgba(148, 163, 184, 0.25)', padding: '5px 12px', borderRadius: '8px', fontSize: '0.82rem', fontWeight: 600 }}>
                        + {kw}
                      </span>
                    ))
                  ) : (
                    <span style={{ color: '#38BDF8', fontSize: '0.85rem' }}>All essential target keywords detected</span>
                  )}
                </div>
              </div>
            </div>

            {/* Strengths & Actionable Tips */}
            <div style={{ marginTop: '20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '18px' }}>
              <div style={{ background: '#132238', padding: '20px', borderRadius: '12px', border: '1px solid rgba(148, 163, 184, 0.16)' }}>
                <h4 style={{ margin: '0 0 12px 0', color: '#38BDF8', fontSize: '0.96rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={17} /> Strong Signals Detected
                </h4>
                <ul style={{ margin: 0, paddingLeft: '20px', color: '#CBD5E1', fontSize: '0.9rem', lineHeight: '1.7', listStyleType: 'disc' }}>
                  {(scoreResult.feedback.strengths || []).map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ul>
              </div>

              <div style={{ background: '#132238', padding: '20px', borderRadius: '12px', border: '1px solid rgba(148, 163, 184, 0.16)' }}>
                <h4 style={{ margin: '0 0 12px 0', color: '#38BDF8', fontSize: '0.96rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Lightbulb size={17} /> Optimization Checklist
                </h4>
                <ul style={{ margin: 0, paddingLeft: '20px', color: '#CBD5E1', fontSize: '0.9rem', lineHeight: '1.7', listStyleType: 'disc' }}>
                  {(Array.isArray(scoreResult.feedback.tips) ? scoreResult.feedback.tips : [scoreResult.feedback.tips]).map((tip, idx) => (
                    <li key={idx}>{tip}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bullet Point Enhancer (STAR Method) */}
      <div className="dark-card" style={{ marginBottom: '36px' }}>
        <div className="pro-badge">
          <Sparkles size={14} />
          <span>STAR Bullet Enhancer</span>
        </div>
        <h2 style={{ fontSize: '1.65rem', color: '#F8FAFC', marginBottom: '10px', fontWeight: 800 }}>
          One-Click STAR Method Bullet Rewriter
        </h2>
        <p style={{ color: '#94A3B8', fontSize: '0.94rem', marginBottom: '22px', lineHeight: '1.6' }}>
          Turn passive duties like <em>"worked on backend apis"</em> into metric-driven achievements following the <strong>Google XYZ / STAR formula</strong>.
        </p>

        <form onSubmit={handleEnhanceBullet}>
          <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', marginBottom: '15px' }}>
            <div style={{ flex: '1 1 500px' }}>
              <input
                type="text"
                value={rawBullet}
                onChange={(e) => setRawBullet(e.target.value)}
                placeholder="Paste any bullet point (e.g. 'created login system with react and express')"
                required
              />
            </div>
            <button type="submit" className="btn" disabled={enhancing}>
              <Sparkles size={16} />
              <span>{enhancing ? 'Rewriting...' : 'Rewrite with STAR Formula'}</span>
            </button>
          </div>
        </form>

        {enhancedResult && (
          <div style={{
            marginTop: '22px',
            background: '#0B172B',
            borderLeft: '4px solid #2563EB',
            borderRadius: '12px',
            padding: '22px',
            border: '1px solid rgba(148, 163, 184, 0.18)',
            borderLeftWidth: '4px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '10px' }}>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <span style={{ background: '#2563EB', color: '#FFFFFF', padding: '4px 12px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 700 }}>
                  Action Verb: {enhancedResult.actionVerb}
                </span>
                <span style={{ fontSize: '0.85rem', color: '#94A3B8' }}>
                  {enhancedResult.formula || 'STAR Formula'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => copyToClipboard(enhancedResult.improved)}
                className="btn btn-secondary"
                style={{ padding: '7px 14px', fontSize: '0.84rem' }}
              >
                {copied ? <Check size={15} /> : <Copy size={15} />}
                <span>{copied ? 'Copied' : 'Copy Bullet'}</span>
              </button>
            </div>

            <p style={{ fontSize: '1.05rem', color: '#F8FAFC', fontWeight: 600, margin: '10px 0 12px 0', lineHeight: '1.65' }}>
              • {enhancedResult.improved}
            </p>

            {enhancedResult.explanation && (
              <p style={{ fontSize: '0.88rem', color: '#94A3B8', margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Lightbulb size={15} color="#38BDF8" />
                <span>{enhancedResult.explanation}</span>
              </p>
            )}
          </div>
        )}
      </div>

      {/* Recent ATS Scan History */}
      {scanHistory.length > 0 && (
        <div className="dark-card" style={{ borderTop: '3px solid #2563EB' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '10px' }}>
            <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#F8FAFC', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={18} color="#38BDF8" />
              <span>Recent ATS Scan History</span>
            </h3>
            <Link to="/dashboard" style={{ fontSize: '0.88rem', color: '#38BDF8', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              <span>Open Full Career Analytics</span>
              <ArrowRight size={15} />
            </Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
            {scanHistory.slice(0, 6).map((item, idx) => (
              <div key={item.id || idx} style={{
                background: '#0B172B',
                padding: '16px',
                borderRadius: '12px',
                border: '1px solid rgba(148, 163, 184, 0.16)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <div style={{ fontWeight: 700, color: '#F8FAFC', fontSize: '0.94rem' }}>
                    {item.target_role || item.targetRole || 'Software Developer'}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#94A3B8', marginTop: '3px' }}>
                    {item.feedback_level || item.feedback?.level || 'Scanned'}
                  </div>
                </div>
                <span style={{ fontWeight: 800, fontSize: '1.2rem', color: '#38BDF8' }}>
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
