import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="home-page">
      {/* Hero Section */}
      <section style={{
        padding: '70px 8%',
        background: 'linear-gradient(135deg, #d7dde8 0%, #757f9a 100%)',
        marginBottom: '50px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '40px'
      }}>
        <div style={{ flex: '1 1 520px', maxWidth: '680px' }}>
          <div style={{
            display: 'inline-block',
            background: 'rgba(30, 41, 59, 0.85)',
            color: '#fff',
            padding: '6px 16px',
            borderRadius: '25px',
            fontSize: '0.85rem',
            fontWeight: 700,
            marginBottom: '15px',
            letterSpacing: '0.5px'
          }}>
            🚀 Advanced AI Career Development Platform
          </div>
          <h1 style={{
            fontFamily: "'Playfair Display', Georgia, 'Times New Roman', serif",
            fontSize: 'clamp(2.8rem, 5.2vw, 4.4rem)',
            color: '#000000',
            lineHeight: '1.15',
            fontWeight: 800,
            marginBottom: '20px'
          }}>
            Accelerate Your Tech Career With AI
          </h1>
          <p style={{
            fontFamily: "'Playfair Display', Georgia, 'Times New Roman', serif",
            fontSize: 'clamp(1.2rem, 2vw, 1.55rem)',
            color: '#000000',
            lineHeight: '1.55',
            marginBottom: '30px'
          }}>
            From semantic ATS resume optimization and voice mock interviews to personalized AI transition roadmaps and 1-click GitHub portfolios — everything you need to break into high-growth tech roles.
          </p>
          <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
            <Link
              to="/career-roadmap"
              className="btn"
              style={{
                backgroundColor: '#4f46e5',
                color: '#ffffff',
                padding: '13px 28px',
                fontSize: '1rem',
                fontWeight: 600,
                borderRadius: '8px',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                boxShadow: '0 4px 14px rgba(79, 70, 229, 0.35)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                textDecoration: 'none'
              }}
            >
              🗺️ AI Career Roadmap
            </Link>

            <Link
              to="/ats-resume"
              className="btn"
              style={{
                backgroundColor: '#1e293b',
                color: '#ffffff',
                padding: '13px 28px',
                fontSize: '1rem',
                fontWeight: 600,
                borderRadius: '8px',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                boxShadow: '0 4px 14px rgba(30, 41, 59, 0.35)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                textDecoration: 'none'
              }}
            >
              🔍 ATS Resume Scanner
            </Link>

            <Link
              to="/mock-interview"
              className="btn"
              style={{
                backgroundColor: '#10b981',
                color: '#ffffff',
                padding: '13px 28px',
                fontSize: '1rem',
                fontWeight: 600,
                borderRadius: '8px',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                boxShadow: '0 4px 14px rgba(16, 185, 129, 0.35)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                textDecoration: 'none'
              }}
            >
              🎙️ Voice Interview
            </Link>
          </div>
        </div>

        <div style={{
          flex: '1 1 420px',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          <img
            src="/carrer.png"
            alt="Career Coach"
            style={{
              maxWidth: '100%',
              width: '560px',
              height: 'auto',
              objectFit: 'contain'
            }}
          />
        </div>
      </section>

      {/* About Section */}
      <section style={{ maxWidth: '1200px', margin: '0 auto 60px', padding: '0 20px' }}>
        <div style={{
          background: '#ffffff',
          borderRadius: '16px',
          padding: '40px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
          display: 'flex',
          alignItems: 'center',
          gap: '40px',
          flexWrap: 'wrap'
        }}>
          <div style={{ flex: '1 1 600px' }}>
            <span style={{ color: '#3e61ad', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', fontSize: '0.85rem' }}>About Platform</span>
            <h2 style={{ fontSize: '2rem', color: '#1e293b', margin: '10px 0 20px', fontWeight: 700 }}>Smart Development System</h2>
            <p style={{ fontSize: '1.05rem', color: '#475569', lineHeight: '1.7' }}>
              Smart Development System is your all-in-one AI career development platform. It integrates semantic ATS resume screening, STAR formula bullet enhancement, voice-enabled mock technical interviews, 1-click GitHub developer portfolios, dynamic career roadmaps, and targeted cold outreach generators.
            </p>
          </div>
          <div style={{ flex: '1 1 300px', textAlign: 'center' }}>
            <img src="/about-image.jpg" alt="About" style={{ maxWidth: '100%', borderRadius: '12px', boxShadow: '0 5px 15px rgba(0,0,0,0.1)' }} />
          </div>
        </div>
      </section>

      {/* Feature Cards Grid */}
      <section style={{ maxWidth: '1200px', margin: '0 auto 60px', padding: '0 20px' }}>
        <h2 style={{ textAlign: 'center', fontSize: '2.2rem', color: '#1e293b', marginBottom: '40px', fontWeight: 700 }}>
          Comprehensive Career Tool Suite
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '30px' }}>
          
          {/* AI Roadmap Card */}
          <div style={{ background: '#fff', borderRadius: '16px', padding: '30px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderTop: '4px solid #4f46e5' }}>
            <div>
              <span style={{ background: '#ede9fe', color: '#5b21b6', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600 }}>New AI Pathway</span>
              <h3 style={{ fontSize: '1.5rem', margin: '15px 0 10px', color: '#1e293b' }}>AI Career Roadmap</h3>
              <p style={{ color: '#64748b', lineHeight: '1.6', marginBottom: '20px' }}>
                Map out step-by-step skill transition milestones from your current background to dream roles like Senior Full Stack or AI Engineer.
              </p>
            </div>
            <Link to="/career-roadmap" className="btn" style={{ textAlign: 'center', background: '#4f46e5' }}>Explore Roadmaps</Link>
          </div>

          {/* AI Outreach Card */}
          <div style={{ background: '#fff', borderRadius: '16px', padding: '30px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderTop: '4px solid #0284c7' }}>
            <div>
              <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600 }}>Cold Pitch</span>
              <h3 style={{ fontSize: '1.5rem', margin: '15px 0 10px', color: '#1e293b' }}>Outreach & Cover Letters</h3>
              <p style={{ color: '#64748b', lineHeight: '1.6', marginBottom: '20px' }}>
                Draft high-conversion recruiter cold emails, tailored cover letters, and punchy LinkedIn connection notes with proof of work.
              </p>
            </div>
            <Link to="/ai-outreach" className="btn" style={{ textAlign: 'center', background: '#0284c7' }}>Generate Outreach</Link>
          </div>

          {/* ATS Card */}
          <div style={{ background: '#fff', borderRadius: '16px', padding: '30px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderTop: '4px solid #3b82f6' }}>
            <div>
              <span style={{ background: '#dbeafe', color: '#1e40af', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600 }}>Semantic ATS</span>
              <h3 style={{ fontSize: '1.5rem', margin: '15px 0 10px', color: '#1e293b' }}>Resume Analyzer & STAR Enhancer</h3>
              <p style={{ color: '#64748b', lineHeight: '1.6', marginBottom: '20px' }}>
                Check if your resume passes applicant tracking systems. Detect keyword gaps, STAR impact metrics, and rewrite bullets in 1 click.
              </p>
            </div>
            <Link to="/ats-resume" className="btn" style={{ textAlign: 'center' }}>Try ATS Analyzer</Link>
          </div>

          {/* Mock Interview Card */}
          <div style={{ background: '#fff', borderRadius: '16px', padding: '30px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderTop: '4px solid #10b981' }}>
            <div>
              <span style={{ background: '#dcfce7', color: '#15803d', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600 }}>Voice AI</span>
              <h3 style={{ fontSize: '1.5rem', margin: '15px 0 10px', color: '#1e293b' }}>Voice Mock Interviews</h3>
              <p style={{ color: '#64748b', lineHeight: '1.6', marginBottom: '20px' }}>
                Simulate real technical rounds with real-time speech-to-text, audio question readouts, filler word tracking, and dynamic follow-up probes.
              </p>
            </div>
            <Link to="/mock-interview" className="btn" style={{ textAlign: 'center', background: '#10b981' }}>Start Practicing</Link>
          </div>

          {/* Portfolio Card */}
          <div style={{ background: '#fff', borderRadius: '16px', padding: '30px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderTop: '4px solid #ec4899' }}>
            <div>
              <span style={{ background: '#fce7f3', color: '#be185d', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600 }}>GitHub Sync</span>
              <h3 style={{ fontSize: '1.5rem', margin: '15px 0 10px', color: '#1e293b' }}>Developer Portfolio</h3>
              <p style={{ color: '#64748b', lineHeight: '1.6', marginBottom: '20px' }}>
                1-click auto-import from public GitHub profiles with real repository stars, tech badges, public URL sharing, and recruiter contact forms.
              </p>
            </div>
            <Link to="/portfolio" className="btn" style={{ textAlign: 'center', background: '#ec4899' }}>Create Portfolio</Link>
          </div>

          {/* Resume Builder Card */}
          <div style={{ background: '#fff', borderRadius: '16px', padding: '30px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderTop: '4px solid #6366f1' }}>
            <div>
              <span style={{ background: '#e0e7ff', color: '#4338ca', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600 }}>Live Builder</span>
              <h3 style={{ fontSize: '1.5rem', margin: '15px 0 10px', color: '#1e293b' }}>Resume Builder</h3>
              <p style={{ color: '#64748b', lineHeight: '1.6', marginBottom: '20px' }}>
                Interactive template editor with live preview, cloud storage persistence, and instant PDF/print export options.
              </p>
            </div>
            <Link to="/resume-builder" className="btn" style={{ textAlign: 'center', background: '#6366f1' }}>Build Resume</Link>
          </div>

        </div>
      </section>
    </div>
  );
};

export default Home;
