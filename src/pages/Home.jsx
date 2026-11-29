import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="home-page" style={{ color: '#f8fafc' }}>
      {/* Hero Section matching Exact Reference Palette & Lighting */}
      <section style={{
        padding: '75px 8% 85px',
        background: `
          radial-gradient(circle 700px at 0% 0%, rgba(170, 187, 211, 0.22) 0%, rgba(132, 155, 184, 0.12) 40%, transparent 70%),
          radial-gradient(circle 850px at 85% 40%, rgba(22, 139, 255, 0.22) 0%, rgba(55, 213, 255, 0.14) 30%, rgba(118, 85, 255, 0.1) 55%, transparent 75%),
          radial-gradient(circle 600px at 45% 15%, rgba(55, 213, 255, 0.12) 0%, transparent 60%),
          linear-gradient(140deg,
            rgba(132, 155, 184, 0.22) 0%,
            rgba(82, 106, 137, 0.3) 25%,
            rgba(23, 40, 63, 0.85) 60%,
            var(--color-midnight-navy) 100%
          )
        `,
        marginBottom: '60px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '40px',
        position: 'relative',
        overflow: 'hidden',
        borderBottom: '1px solid rgba(55, 213, 255, 0.15)'
      }}>
        {/* Subtle background ambient blur blobs */}
        <div style={{
          position: 'absolute',
          top: '-10%',
          left: '5%',
          width: '400px',
          height: '400px',
          background: 'radial-gradient(circle, rgba(170, 187, 211, 0.2) 0%, transparent 70%)',
          borderRadius: '50%',
          filter: 'blur(80px)',
          pointerEvents: 'none'
        }}></div>

        <div style={{ flex: '1 1 540px', maxWidth: '680px', zIndex: 1 }}>
          {/* Glowing Pill Tag */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'rgba(23, 40, 63, 0.85)',
            color: '#37D5FF',
            padding: '7px 22px',
            borderRadius: '30px',
            fontSize: '0.88rem',
            fontWeight: 700,
            marginBottom: '22px',
            border: '1px solid rgba(55, 213, 255, 0.35)',
            boxShadow: '0 0 16px rgba(55, 213, 255, 0.25)',
            backdropFilter: 'blur(8px)'
          }}>
            <span>🚀</span> Advanced AI Career Development Platform
          </div>

          {/* Heading with Neon Gradient on AI */}
          <h1 style={{
            fontSize: 'clamp(2.8rem, 5vw, 4.3rem)',
            color: '#ffffff',
            lineHeight: '1.14',
            fontWeight: 800,
            marginBottom: '22px',
            letterSpacing: '-0.5px'
          }}>
            Accelerate Your Tech Career With <span className="neon-gradient-text">AI</span>
          </h1>

          {/* Subtitle */}
          <p style={{
            fontSize: 'clamp(1.05rem, 1.8vw, 1.25rem)',
            color: '#cbd5e1',
            lineHeight: '1.65',
            marginBottom: '35px',
            maxWidth: '620px'
          }}>
            From semantic ATS resume optimization and voice mock interviews to personalized AI transition roadmaps and 1-click GitHub portfolios – everything you need to break into high-growth tech roles.
          </p>

          {/* Action Buttons matching Exact Reference Colors */}
          <div style={{ display: 'flex', gap: '18px', flexWrap: 'wrap', alignItems: 'center' }}>
            <Link
              to="/ats-resume"
              style={{
                background: 'linear-gradient(135deg, #168BFF 0%, #7655FF 100%)',
                color: '#ffffff',
                padding: '14px 34px',
                fontSize: '1.05rem',
                fontWeight: 700,
                borderRadius: '30px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                textDecoration: 'none',
                boxShadow: '0 4px 20px rgba(22, 139, 255, 0.5), 0 0 20px rgba(118, 85, 255, 0.3)',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 6px 28px rgba(22, 139, 255, 0.65), 0 0 25px rgba(55, 213, 255, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 20px rgba(22, 139, 255, 0.5), 0 0 20px rgba(118, 85, 255, 0.3)';
              }}
            >
              Get Started Free
            </Link>

            <a
              href="#features-suite"
              style={{
                background: 'rgba(170, 187, 211, 0.08)',
                color: '#ffffff',
                padding: '14px 28px',
                fontSize: '1rem',
                fontWeight: 600,
                borderRadius: '30px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                textDecoration: 'none',
                border: '1px solid rgba(170, 187, 211, 0.3)',
                backdropFilter: 'blur(10px)',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(170, 187, 211, 0.16)';
                e.currentTarget.style.borderColor = 'rgba(55, 213, 255, 0.5)';
                e.currentTarget.style.boxShadow = '0 0 20px rgba(55, 213, 255, 0.25)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(170, 187, 211, 0.08)';
                e.currentTarget.style.borderColor = 'rgba(170, 187, 211, 0.3)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <span>▷</span> Watch Demo
            </a>
          </div>
        </div>

        {/* 3D Glowing Career Artwork matching the uploaded reference image */}
        <div style={{
          flex: '1 1 480px',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1,
          position: 'relative'
        }}>
          {/* Ambient glow underneath image */}
          <div style={{
            position: 'absolute',
            width: '90%',
            height: '90%',
            background: 'radial-gradient(circle, rgba(22, 139, 255, 0.25) 0%, rgba(55, 213, 255, 0.18) 35%, rgba(118, 85, 255, 0.12) 65%, transparent 80%)',
            filter: 'blur(50px)',
            zIndex: 0
          }}></div>

          <img
            src="/carrer.png"
            alt="AI Career Coach 3D Artwork"
            style={{
              maxWidth: '100%',
              width: '600px',
              height: 'auto',
              objectFit: 'contain',
              position: 'relative',
              zIndex: 1,
              borderRadius: '16px',
              filter: 'drop-shadow(0 20px 40px rgba(11, 23, 43, 0.75)) drop-shadow(0 0 30px rgba(22, 139, 255, 0.25))'
            }}
          />
        </div>
      </section>

      {/* About Section - Matching Palette */}
      <section style={{ maxWidth: '1240px', margin: '0 auto 70px', padding: '0 24px' }}>
        <div className="dark-card" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '40px',
          flexWrap: 'wrap',
          background: 'linear-gradient(135deg, rgba(23, 40, 63, 0.88) 0%, rgba(11, 23, 43, 0.92) 100%)',
          border: '1px solid rgba(55, 213, 255, 0.2)'
        }}>
          <div style={{ flex: '1 1 580px' }}>
            <span style={{ color: '#37D5FF', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', fontSize: '0.85rem' }}>
              ABOUT PLATFORM
            </span>
            <h2 style={{ fontSize: '2.2rem', color: '#ffffff', margin: '10px 0 18px', fontWeight: 800 }}>
              Smart Career Development System
            </h2>
            <p style={{ fontSize: '1.05rem', color: '#cbd5e1', lineHeight: '1.75' }}>
              Smart Development System is your all-in-one AI career development ecosystem. Built for developers, students, and engineers looking to level up, our platform unites semantic ATS resume screening, STAR formula bullet enhancement, voice-enabled mock technical interviews, 1-click GitHub developer portfolios, dynamic transition roadmaps, and high-conversion cold outreach generators.
            </p>
          </div>
          <div style={{ flex: '1 1 300px', textAlign: 'center' }}>
            <img
              src="/about-image.jpg"
              alt="About Career Coach"
              style={{
                maxWidth: '100%',
                borderRadius: '16px',
                border: '1px solid rgba(55, 213, 255, 0.25)',
                boxShadow: '0 10px 30px rgba(11, 23, 43, 0.6), 0 0 20px rgba(22, 139, 255, 0.2)'
              }}
            />
          </div>
        </div>
      </section>

      {/* Feature Cards Grid */}
      <section id="features-suite" style={{ maxWidth: '1240px', margin: '0 auto 70px', padding: '0 24px', scrollMarginTop: '100px' }}>
        <div style={{ textAlign: 'center', marginBottom: '45px' }}>
          <span style={{ color: '#37D5FF', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', fontSize: '0.85rem' }}>
            NEXT-GENERATION SUITE
          </span>
          <h2 style={{ fontSize: '2.4rem', color: '#ffffff', marginTop: '8px', fontWeight: 800 }}>
            Everything You Need to Land Top Tech Roles
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '30px' }}>
          
          {/* ATS Card */}
          <div className="dark-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderTop: '4px solid #37D5FF' }}>
            <div>
              <span style={{ background: 'rgba(55, 213, 255, 0.15)', color: '#37D5FF', padding: '5px 14px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 700 }}>
                🔍 Semantic ATS Scanner
              </span>
              <h3 style={{ fontSize: '1.5rem', margin: '18px 0 10px', color: '#ffffff' }}>Resume Analyzer & STAR Enhancer</h3>
              <p style={{ color: '#cbd5e1', lineHeight: '1.65', marginBottom: '22px' }}>
                Test if your resume passes applicant tracking systems. Detect keyword gaps, score STAR impact metrics, and rewrite bullets in 1 click.
              </p>
            </div>
            <Link to="/ats-resume" className="btn" style={{ textAlign: 'center' }}>
              Try ATS Scanner →
            </Link>
          </div>

          {/* Voice Interview Card */}
          <div className="dark-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderTop: '4px solid #10b981' }}>
            <div>
              <span style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#34d399', padding: '5px 14px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 700 }}>
                🎙️ Voice AI Simulator
              </span>
              <h3 style={{ fontSize: '1.5rem', margin: '18px 0 10px', color: '#ffffff' }}>Voice Mock Interviews</h3>
              <p style={{ color: '#cbd5e1', lineHeight: '1.65', marginBottom: '22px' }}>
                Simulate real technical rounds with real-time speech-to-text, audio question readouts, filler word tracking, and dynamic follow-up probes.
              </p>
            </div>
            <Link to="/mock-interview" className="btn" style={{ textAlign: 'center' }}>
              Start Voice Practice →
            </Link>
          </div>

          {/* AI Roadmap Card */}
          <div className="dark-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderTop: '4px solid #7655FF' }}>
            <div>
              <span style={{ background: 'rgba(118, 85, 255, 0.15)', color: '#a5b4fc', padding: '5px 14px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 700 }}>
                🗺️ Career Pathway
              </span>
              <h3 style={{ fontSize: '1.5rem', margin: '18px 0 10px', color: '#ffffff' }}>AI Career Roadmap</h3>
              <p style={{ color: '#cbd5e1', lineHeight: '1.65', marginBottom: '22px' }}>
                Map out step-by-step skill transition milestones from your current background to dream roles like Senior Full Stack or AI Engineer.
              </p>
            </div>
            <Link to="/career-roadmap" className="btn" style={{ textAlign: 'center' }}>
              Explore Roadmaps →
            </Link>
          </div>

          {/* AI Outreach Card */}
          <div className="dark-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderTop: '4px solid #168BFF' }}>
            <div>
              <span style={{ background: 'rgba(22, 139, 255, 0.15)', color: '#37D5FF', padding: '5px 14px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 700 }}>
                ✉️ Cold Pitch Suite
              </span>
              <h3 style={{ fontSize: '1.5rem', margin: '18px 0 10px', color: '#ffffff' }}>Outreach & Cover Letters</h3>
              <p style={{ color: '#cbd5e1', lineHeight: '1.65', marginBottom: '22px' }}>
                Draft high-conversion recruiter cold emails, tailored cover letters, and punchy LinkedIn connection notes with proof of work.
              </p>
            </div>
            <Link to="/ai-outreach" className="btn" style={{ textAlign: 'center' }}>
              Generate Outreach →
            </Link>
          </div>

          {/* Portfolio Card */}
          <div className="dark-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderTop: '4px solid #37D5FF' }}>
            <div>
              <span style={{ background: 'rgba(55, 213, 255, 0.15)', color: '#37D5FF', padding: '5px 14px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 700 }}>
                ⚡ GitHub Sync
              </span>
              <h3 style={{ fontSize: '1.5rem', margin: '18px 0 10px', color: '#ffffff' }}>Developer Portfolio</h3>
              <p style={{ color: '#cbd5e1', lineHeight: '1.65', marginBottom: '22px' }}>
                1-click auto-import from public GitHub profiles with repository stars, tech badges, public URL sharing, and recruiter contact forms.
              </p>
            </div>
            <Link to="/portfolio" className="btn" style={{ textAlign: 'center' }}>
              Create Portfolio →
            </Link>
          </div>

          {/* Resume Builder Card */}
          <div className="dark-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderTop: '4px solid #7655FF' }}>
            <div>
              <span style={{ background: 'rgba(118, 85, 255, 0.15)', color: '#a5b4fc', padding: '5px 14px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 700 }}>
                📝 Live Editor
              </span>
              <h3 style={{ fontSize: '1.5rem', margin: '18px 0 10px', color: '#ffffff' }}>Resume Builder</h3>
              <p style={{ color: '#cbd5e1', lineHeight: '1.65', marginBottom: '22px' }}>
                Interactive template editor with live preview, cloud storage persistence, and instant PDF/print export options.
              </p>
            </div>
            <Link to="/resume-builder" className="btn" style={{ textAlign: 'center' }}>
              Build My Resume →
            </Link>
          </div>

        </div>
      </section>
    </div>
  );
};

export default Home;
