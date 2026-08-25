import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="home-page">
      {/* Hero Section */}
      <section style={{
        padding: '70px 5%',
        background: 'linear-gradient(135deg, #1e293b 0%, #3e61ad 50%, #2563eb 100%)',
        borderRadius: '0 0 36px 36px',
        marginBottom: '50px',
        boxShadow: '0 12px 30px rgba(37, 99, 235, 0.25)',
        color: '#ffffff'
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '40px'
        }}>
          <div style={{ flex: '1 1 500px' }}>
            <h1 style={{ fontSize: '3rem', color: '#ffffff', lineHeight: '1.2', fontWeight: 800, marginBottom: '20px' }}>
              Grow Fast With an <span style={{ color: '#38bdf8' }}>AI Career Coach</span>
            </h1>
            <p style={{ fontSize: '1.15rem', color: '#e2e8f0', lineHeight: '1.7', marginBottom: '30px' }}>
              Whether you're starting your career, switching paths, or aiming higher, our AI-driven tools help you stand out and succeed. Explore ATS resume analyzers, smart resume builders, AI mock interviews, and personalized advice — all in one place.
            </p>
            <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
              <Link to="/resume-builder" className="btn" style={{ background: '#38bdf8', color: '#0f172a', fontWeight: 700 }}>
                <i className="fas fa-file-invoice" style={{ marginRight: '8px' }}></i> Create My Resume
              </Link>
              <Link to="/ats-resume" className="btn btn-secondary" style={{ background: 'rgba(255, 255, 255, 0.15)', color: '#ffffff', border: '1px solid rgba(255, 255, 255, 0.3)' }}>
                <i className="fas fa-search" style={{ marginRight: '8px' }}></i> Try ATS Scanner
              </Link>
            </div>
          </div>
          <div style={{
            flex: '1 1 400px',
            textAlign: 'center',
            background: 'rgba(255, 255, 255, 0.1)',
            padding: '20px',
            borderRadius: '28px',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            boxShadow: '0 15px 35px rgba(0, 0, 0, 0.2)'
          }}>
            <img src="/carrer.png" alt="Career Coach" style={{ maxWidth: '100%', height: 'auto', borderRadius: '20px', filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.2))' }} />
          </div>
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
              Smart Development System is your all-in-one career development platform designed to help students and professionals grow smarter. Our tools assist you in creating ATS-friendly resumes, preparing for mock interviews, building personal portfolios, and crafting a confident self-introduction — all essential to achieving your dream career.
            </p>
          </div>
          <div style={{ flex: '1 1 300px', textAlign: 'center' }}>
            <img src="/about-image.jpg" alt="About" style={{ maxWidth: '100%', borderRadius: '12px', boxShadow: '0 5px 15px rgba(0,0,0,0.1)' }} />
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section style={{ maxWidth: '1200px', margin: '0 auto 60px', padding: '0 20px' }}>
        <h2 style={{ textAlign: 'center', fontSize: '2.2rem', color: '#1e293b', marginBottom: '40px', fontWeight: 700 }}>Why Choose Us?</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '25px' }}>
          <div style={{ background: '#fff', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', borderTop: '4px solid #3e61ad' }}>
            <div style={{ fontSize: '2.5rem', color: '#3e61ad', marginBottom: '15px' }}><i className="fas fa-file-alt"></i></div>
            <h3 style={{ fontSize: '1.3rem', marginBottom: '10px', color: '#1e293b' }}>Resume Builder</h3>
            <p style={{ color: '#64748b', lineHeight: '1.6' }}>Generate a professional, ATS-friendly resume in minutes using smart interactive templates.</p>
          </div>

          <div style={{ background: '#fff', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', borderTop: '4px solid #10b981' }}>
            <div style={{ fontSize: '2.5rem', color: '#10b981', marginBottom: '15px' }}><i className="fas fa-user-tie"></i></div>
            <h3 style={{ fontSize: '1.3rem', marginBottom: '10px', color: '#1e293b' }}>Mock Interview Platform</h3>
            <p style={{ color: '#64748b', lineHeight: '1.6' }}>Practice with AI-generated industry questions and get instant feedback on your answers.</p>
          </div>

          <div style={{ background: '#fff', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', borderTop: '4px solid #8b5cf6' }}>
            <div style={{ fontSize: '2.5rem', color: '#8b5cf6', marginBottom: '15px' }}><i className="fas fa-chart-line"></i></div>
            <h3 style={{ fontSize: '1.3rem', marginBottom: '10px', color: '#1e293b' }}>Career Growth Tools</h3>
            <p style={{ color: '#64748b', lineHeight: '1.6' }}>Get actionable resources, portfolio templates, and pitch tools to elevate your job search.</p>
          </div>
        </div>
      </section>

      {/* Feature Cards Grid */}
      <section style={{ maxWidth: '1200px', margin: '0 auto 60px', padding: '0 20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '30px' }}>
          
          {/* ATS Card */}
          <div style={{ background: '#fff', borderRadius: '16px', padding: '30px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <span style={{ background: '#dbeafe', color: '#1e40af', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600 }}>ATS Scanner</span>
              <h3 style={{ fontSize: '1.5rem', margin: '15px 0 10px', color: '#1e293b' }}>Resume Analyzer</h3>
              <p style={{ color: '#64748b', lineHeight: '1.6', marginBottom: '20px' }}>
                Check if your resume passes applicant tracking systems. Detect keyword gaps, formatting issues, and calculate match scores.
              </p>
            </div>
            <Link to="/ats-resume" className="btn" style={{ textAlign: 'center' }}>Try ATS Analyzer</Link>
          </div>

          {/* Resume Builder Card */}
          <div style={{ background: '#fff', borderRadius: '16px', padding: '30px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <span style={{ background: '#d1fae5', color: '#065f46', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600 }}>Easy Builder</span>
              <h3 style={{ fontSize: '1.5rem', margin: '15px 0 10px', color: '#1e293b' }}>Impressive Resumes</h3>
              <p style={{ color: '#64748b', lineHeight: '1.6', marginBottom: '20px' }}>
                Effortless resume creation with real-time preview, modern HR-approved templates, and instant PDF download options.
              </p>
            </div>
            <Link to="/resume-builder" className="btn" style={{ textAlign: 'center' }}>Start My Resume</Link>
          </div>

          {/* Mock Interview Card */}
          <div style={{ background: '#fff', borderRadius: '16px', padding: '30px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <span style={{ background: '#f3e8ff', color: '#6b21a8', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600 }}>AI Practice</span>
              <h3 style={{ fontSize: '1.5rem', margin: '15px 0 10px', color: '#1e293b' }}>Mock Interviews</h3>
              <p style={{ color: '#64748b', lineHeight: '1.6', marginBottom: '20px' }}>
                Simulate real interview scenarios with domain-specific questions, answer evaluation, and confidence building.
              </p>
            </div>
            <Link to="/mock-interview" className="btn" style={{ textAlign: 'center' }}>Start Practicing</Link>
          </div>

          {/* Self Intro Card */}
          <div style={{ background: '#fff', borderRadius: '16px', padding: '30px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <span style={{ background: '#fef3c7', color: '#92400e', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600 }}>Pitch Builder</span>
              <h3 style={{ fontSize: '1.5rem', margin: '15px 0 10px', color: '#1e293b' }}>Self Introduction</h3>
              <p style={{ color: '#64748b', lineHeight: '1.6', marginBottom: '20px' }}>
                Craft an impactful elevator pitch for interviews and networking events to leave a lasting first impression.
              </p>
            </div>
            <Link to="/self-intro" className="btn" style={{ textAlign: 'center' }}>Practice Introduction</Link>
          </div>

          {/* Portfolio Card */}
          <div style={{ background: '#fff', borderRadius: '16px', padding: '30px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <span style={{ background: '#ffe4e6', color: '#9f1239', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600 }}>Showcase</span>
              <h3 style={{ fontSize: '1.5rem', margin: '15px 0 10px', color: '#1e293b' }}>Portfolio Generator</h3>
              <p style={{ color: '#64748b', lineHeight: '1.6', marginBottom: '20px' }}>
                Showcase your skills and project highlights with responsive, modern portfolio templates built for developers.
              </p>
            </div>
            <Link to="/portfolio" className="btn" style={{ textAlign: 'center' }}>Create Portfolio</Link>
          </div>

        </div>
      </section>
    </div>
  );
};

export default Home;
