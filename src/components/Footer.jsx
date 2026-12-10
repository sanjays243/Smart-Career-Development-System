import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="react-footer">
      <div className="footer-grid">
        <div>
          <h3>Smart Career Coach</h3>
          <p style={{ fontSize: '0.9rem', color: '#A1A1AA', lineHeight: '1.65' }}>
            Empowering job seekers and software engineers with ATS resume analysis, live resume building, voice mock interviews, and portfolio hosting.
          </p>
        </div>

        <div>
          <h3>Quick Links</h3>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/ats-resume">ATS Resume Check</Link></li>
            <li><Link to="/resume-builder">Resume Builder</Link></li>
            <li><Link to="/mock-interview">Mock Interview</Link></li>
            <li><Link to="/portfolio">Portfolio Generator</Link></li>
            <li><Link to="/dashboard">Career Dashboard</Link></li>
          </ul>
        </div>

        <div>
          <h3>Platform Modules</h3>
          <ul>
            <li><Link to="/ats-resume">ATS Keyword Optimization</Link></li>
            <li><Link to="/mock-interview">Voice Interview Practice</Link></li>
            <li><Link to="/career-roadmap">Career Roadmaps</Link></li>
            <li><Link to="/ai-outreach">Outreach & Cover Letters</Link></li>
            <li><Link to="/self-intro">Self-Introduction Scripts</Link></li>
          </ul>
        </div>

        <div>
          <h3>Contact</h3>
          <ul>
            <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Mail size={15} color="#10B981" />
              <span>support@smartcareer.com</span>
            </li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Phone size={15} color="#10B981" />
              <span>+1 (800) 555-SMART</span>
            </li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MapPin size={15} color="#10B981" />
              <span>Tech Park, Innovation Hub</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="copyright">
        &copy; {new Date().getFullYear()} Smart Career Coach. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
