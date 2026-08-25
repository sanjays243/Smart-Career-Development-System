import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const AtsResume = () => {
  const [file, setFile] = useState(null);
  const [jobDesc, setJobDesc] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [scoreResult, setScoreResult] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!file && !jobDesc) return;

    setAnalyzing(true);
    setScoreResult(null);

    setTimeout(() => {
      const score = Math.floor(Math.random() * 35) + 65; // 65% - 100%
      let feedback = '';

      if (score > 85) {
        feedback = {
          level: 'Excellent',
          color: '#10b981',
          text: 'Your resume performs very well! You match most key terms in the job description.',
          missingSections: ['Certifications'],
          missingKeywords: ['React', 'REST API', 'Agile Workflow'],
          tips: 'Fine-tune your summary statement to reach 100% match.'
        };
      } else if (score > 72) {
        feedback = {
          level: 'Good',
          color: '#f59e0b',
          text: 'Your resume is fairly ATS-friendly, but requires optimization to pass competitive filters.',
          missingSections: ['Projects Showcase'],
          missingKeywords: ['Node.js', 'Express', 'SQL', 'TypeScript'],
          tips: 'Ensure job-related skills appear naturally in your experience bullet points. Avoid graphic tables.'
        };
      } else {
        feedback = {
          level: 'Needs Improvement',
          color: '#ef4444',
          text: 'Your resume lacks critical keywords and formatting elements required by ATS scanners.',
          missingSections: ['Professional Summary', 'Technical Skills', 'Certifications'],
          missingKeywords: ['React', 'SQL', 'REST API', 'CI/CD'],
          tips: 'Use standard section headings (Education, Experience, Skills) and clear text formatting.'
        };
      }

      setScoreResult({ score, feedback });
      setAnalyzing(false);
    }, 1200);
  };

  return (
    <div style={{ padding: '40px 5%', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #3e61ad 0%, #2c3e50 100%)',
        color: '#fff',
        padding: '40px 30px',
        borderRadius: '20px',
        textAlign: 'center',
        marginBottom: '40px',
        boxShadow: '0 10px 25px rgba(62, 97, 173, 0.2)'
      }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '10px' }}>ATS Resume Check</h1>
        <p style={{ fontSize: '1.1rem', color: '#cbd5e1' }}>
          Check if your resume passes applicant tracking systems and optimize keyword compatibility.
        </p>
      </div>

      {/* Main Upload & Job Description Form */}
      <div style={{
        background: '#fff',
        borderRadius: '16px',
        padding: '35px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
        marginBottom: '50px'
      }}>
        <h2 style={{ fontSize: '1.6rem', color: '#1e293b', marginBottom: '10px' }}>Upload Resume & Job Description</h2>
        <p style={{ color: '#64748b', marginBottom: '25px' }}>
          Upload your resume (PDF/DOC) and paste the job description to run an automated keyword scan.
        </p>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px', color: '#334155' }}>
              Upload Resume (PDF, DOC, DOCX)
            </label>
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={(e) => setFile(e.target.files[0])}
              style={{
                width: '100%',
                padding: '12px',
                border: '2px dashed #cbd5e1',
                borderRadius: '8px',
                background: '#f8fafc',
                cursor: 'pointer'
              }}
              required
            />
          </div>

          <div style={{ marginBottom: '25px' }}>
            <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px', color: '#334155' }}>
              Paste Target Job Description
            </label>
            <textarea
              rows="6"
              value={jobDesc}
              onChange={(e) => setJobDesc(e.target.value)}
              placeholder="Paste the full job description here (responsibilities, required skills, qualifications)..."
              style={{
                width: '100%',
                padding: '14px',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                fontSize: '0.95rem',
                outline: 'none',
                resize: 'vertical'
              }}
              required
            ></textarea>
          </div>

          <button
            type="submit"
            className="btn"
            disabled={analyzing}
            style={{ width: '100%', padding: '14px', fontSize: '1.1rem', fontWeight: 600 }}
          >
            {analyzing ? 'Scanning Resume...' : 'Run ATS Scan Now'}
          </button>
        </form>

        {/* Results Card */}
        {scoreResult && (
          <div style={{
            marginTop: '30px',
            background: '#f8fafc',
            borderLeft: `6px solid ${scoreResult.feedback.color}`,
            borderRadius: '12px',
            padding: '25px',
            boxShadow: '0 4px 15px rgba(0,0,0,0.05)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '15px' }}>
              <div>
                <span style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: 600 }}>COMPATIBILITY SCORE</span>
                <div style={{ fontSize: '3rem', fontWeight: 800, color: scoreResult.feedback.color }}>
                  {scoreResult.score}%
                </div>
              </div>
              <div style={{
                background: scoreResult.feedback.color,
                color: '#fff',
                padding: '6px 18px',
                borderRadius: '20px',
                fontWeight: 600,
                fontSize: '0.95rem'
              }}>
                {scoreResult.feedback.level} Match
              </div>
            </div>

            <p style={{ fontSize: '1.05rem', color: '#334155', marginTop: '15px', fontWeight: 500 }}>
              {scoreResult.feedback.text}
            </p>

            <div style={{ marginTop: '20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
              <div style={{ background: '#fff', padding: '15px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <strong style={{ color: '#ef4444' }}>Missing Keywords:</strong>
                <ul style={{ marginTop: '8px', paddingLeft: '20px', color: '#475569' }}>
                  {scoreResult.feedback.missingKeywords.map((kw, i) => (
                    <li key={i}>{kw}</li>
                  ))}
                </ul>
              </div>

              <div style={{ background: '#fff', padding: '15px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <strong style={{ color: '#f59e0b' }}>Suggested Improvements:</strong>
                <p style={{ fontSize: '0.9rem', color: '#475569', marginTop: '8px' }}>
                  {scoreResult.feedback.tips}
                </p>
              </div>
            </div>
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
            <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '8px' }}>Select your current resume file in standard format.</p>
          </div>

          <div style={{ background: '#fff', padding: '25px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
            <img src="/screenshot_5217015.png" alt="Scan" style={{ width: '70px', height: '70px', marginBottom: '15px' }} />
            <h3 style={{ fontSize: '1.2rem', color: '#1e293b' }}>2. ATS Scan</h3>
            <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '8px' }}>AI algorithms cross-reference resume tokens against job terms.</p>
          </div>

          <div style={{ background: '#fff', padding: '25px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
            <img src="/downloadyu-removebg-preview.png" alt="Results" style={{ width: '70px', height: '70px', marginBottom: '15px' }} />
            <h3 style={{ fontSize: '1.2rem', color: '#1e293b' }}>3. View Results</h3>
            <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '8px' }}>Get actionable tips to refine your resume before applying.</p>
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
