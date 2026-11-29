import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="react-footer">
      <div className="footer-grid">
        <div>
          <h3>Smart Career Coach</h3>
          <p style={{ fontSize: '0.9rem', color: '#94a3b8', lineHeight: '1.6' }}>
            Empowering job seekers with AI-driven tools, ATS resume scanning, interactive resume building, and mock interview practice.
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
            <li><Link to="/self-intro">Self Introduction</Link></li>
          </ul>
        </div>

        <div>
          <h3>Services</h3>
          <ul>
            <li><a href="#services">ATS Keyword Optimization</a></li>
            <li><a href="#services">Mock Interview Practice</a></li>
            <li><a href="#services">Portfolio Creation</a></li>
            <li><a href="#services">Career Guidance</a></li>
          </ul>
        </div>

        <div>
          <h3>Contact Us</h3>
          <ul>
            <li><i className="fas fa-envelope"></i> support@smartcareer.com</li>
            <li><i className="fas fa-phone"></i> +1 (800) 555-SMART</li>
            <li><i className="fas fa-map-marker-alt"></i> Tech Park, Innovation Hub</li>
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
