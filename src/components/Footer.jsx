import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="react-footer">
      <div className="footer-grid">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <img src="/logo.png" alt="Smart Career Coach" style={{ width: '36px', height: '36px', objectFit: 'contain', filter: 'drop-shadow(0 0 6px rgba(0, 210, 255, 0.4))' }} />
            <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '1.3rem' }}>
              Smart <span style={{ color: '#00d2ff' }}>Career Coach</span>
            </h3>
          </div>
          <p style={{ fontSize: '0.88rem', color: '#94a3b8', lineHeight: '1.6' }}>
            Advanced AI Career Development Platform empowering candidates with ATS resume intelligence, voice mock interviews, career roadmaps, and recruiter outreach.
          </p>
        </div>

        <div>
          <h3>Quick Links</h3>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/career-roadmap">AI Career Roadmap</Link></li>
            <li><Link to="/ats-resume">ATS Resume Scanner</Link></li>
            <li><Link to="/resume-builder">Resume Builder</Link></li>
            <li><Link to="/mock-interview">Voice Mock Interview</Link></li>
            <li><Link to="/ai-outreach">Outreach & Cover Letters</Link></li>
            <li><Link to="/portfolio">Developer Portfolio</Link></li>
          </ul>
        </div>

        <div>
          <h3>AI Capabilities</h3>
          <ul>
            <li><Link to="/ats-resume">STAR Bullet Point Rewriter</Link></li>
            <li><Link to="/mock-interview">Real-Time Speech STT & Analytics</Link></li>
            <li><Link to="/career-roadmap">Skill Gap & Milestones</Link></li>
            <li><Link to="/portfolio">1-Click GitHub Repository Sync</Link></li>
          </ul>
        </div>

        <div>
          <h3>Contact Us</h3>
          <ul>
            <li><i className="fas fa-envelope"></i> support@smartcareer.coach</li>
            <li><i className="fas fa-phone"></i> +1 (800) 555-SMART</li>
            <li><i className="fas fa-map-marker-alt"></i> Tech Park, Innovation Hub</li>
          </ul>
        </div>
      </div>

      <div className="copyright">
        &copy; {new Date().getFullYear()} Smart Career Coach. Advanced AI Career Development Platform. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
