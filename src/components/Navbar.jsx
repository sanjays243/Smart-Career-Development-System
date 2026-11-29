import React, { useState, useEffect, useRef } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [username, setUsername] = useState('');
  const [activeDropdown, setActiveDropdown] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const navRef = useRef(null);

  useEffect(() => {
    const user = localStorage.getItem('username');
    if (user) {
      setUsername(user);
    }
  }, []);

  // Close menus when route changes
  useEffect(() => {
    setIsOpen(false);
    setActiveDropdown(null);
  }, [location.pathname]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('username');
    localStorage.removeItem('token');
    setUsername('');
    navigate('/login');
  };

  const toggleDropdown = (name, e) => {
    e.stopPropagation();
    setActiveDropdown(prev => (prev === name ? null : name));
  };

  const isPathActive = (paths) => {
    return paths.some(p => location.pathname === p);
  };

  return (
    <nav className="react-navbar" ref={navRef}>
      <div className="navbar-inner">
        {/* Brand Logo with New Neon Emblem & Typography */}
        <Link to="/" className="logo-container">
          <div className="logo-badge">
            <img src="/logo.png" alt="Smart Career Coach" className="logo-img" />
          </div>
          <div className="logo-brand-block">
            <div className="logo-text">
              <span className="logo-smart">Smart</span>
              <span className="logo-career"> Career Coach</span>
            </div>
            <span className="logo-tagline">Advanced AI Career Platform</span>
          </div>
        </Link>

        {/* Navigation Links / Dropdown Menu */}
        <div className={`nav-links ${isOpen ? 'open' : ''}`}>
          <NavLink to="/" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            Home
          </NavLink>

          {/* 1. Resume Tools Dropdown */}
          <div
            className={`nav-dropdown ${activeDropdown === 'resume' ? 'open' : ''} ${isPathActive(['/ats-resume', '/resume-builder']) ? 'parent-active' : ''}`}
            onMouseEnter={() => window.innerWidth > 1024 && setActiveDropdown('resume')}
            onMouseLeave={() => window.innerWidth > 1024 && setActiveDropdown(null)}
          >
            <button
              type="button"
              className="dropdown-trigger"
              onClick={(e) => toggleDropdown('resume', e)}
            >
              <span>Resume Suite</span>
              <i className="fas fa-chevron-down caret-icon"></i>
            </button>
            <div className="dropdown-menu">
              <Link to="/ats-resume" className="dropdown-item">
                <div className="dropdown-icon" style={{ color: '#00d2ff', background: 'rgba(0, 210, 255, 0.15)' }}>
                  <i className="fas fa-file-search"></i>
                </div>
                <div>
                  <div className="dropdown-title">ATS Resume Scanner</div>
                  <div className="dropdown-desc">Score keyword match & STAR bullet rewriter</div>
                </div>
              </Link>
              <Link to="/resume-builder" className="dropdown-item">
                <div className="dropdown-icon" style={{ color: '#10b981', background: 'rgba(16, 185, 129, 0.15)' }}>
                  <i className="fas fa-file-alt"></i>
                </div>
                <div>
                  <div className="dropdown-title">Resume Builder</div>
                  <div className="dropdown-desc">Interactive templates with instant PDF export</div>
                </div>
              </Link>
            </div>
          </div>

          {/* 2. Interview & Pitch Dropdown */}
          <div
            className={`nav-dropdown ${activeDropdown === 'interview' ? 'open' : ''} ${isPathActive(['/mock-interview', '/self-intro']) ? 'parent-active' : ''}`}
            onMouseEnter={() => window.innerWidth > 1024 && setActiveDropdown('interview')}
            onMouseLeave={() => window.innerWidth > 1024 && setActiveDropdown(null)}
          >
            <button
              type="button"
              className="dropdown-trigger"
              onClick={(e) => toggleDropdown('interview', e)}
            >
              <span>Interview Prep</span>
              <i className="fas fa-chevron-down caret-icon"></i>
            </button>
            <div className="dropdown-menu">
              <Link to="/mock-interview" className="dropdown-item">
                <div className="dropdown-icon" style={{ color: '#a855f7', background: 'rgba(168, 85, 247, 0.15)' }}>
                  <i className="fas fa-microphone-alt"></i>
                </div>
                <div>
                  <div className="dropdown-title">Voice Mock Interview</div>
                  <div className="dropdown-desc">Speech STT practice with dynamic AI follow-ups</div>
                </div>
              </Link>
              <Link to="/self-intro" className="dropdown-item">
                <div className="dropdown-icon" style={{ color: '#fbbf24', background: 'rgba(251, 191, 36, 0.15)' }}>
                  <i className="fas fa-user-tie"></i>
                </div>
                <div>
                  <div className="dropdown-title">Elevator Pitch Builder</div>
                  <div className="dropdown-desc">Craft powerful 30s self-introductions</div>
                </div>
              </Link>
            </div>
          </div>

          {/* 3. Career & Portfolio Dropdown */}
          <div
            className={`nav-dropdown ${activeDropdown === 'career' ? 'open' : ''} ${isPathActive(['/career-roadmap', '/ai-outreach', '/portfolio']) ? 'parent-active' : ''}`}
            onMouseEnter={() => window.innerWidth > 1024 && setActiveDropdown('career')}
            onMouseLeave={() => window.innerWidth > 1024 && setActiveDropdown(null)}
          >
            <button
              type="button"
              className="dropdown-trigger"
              onClick={(e) => toggleDropdown('career', e)}
            >
              <span>Career Growth</span>
              <i className="fas fa-chevron-down caret-icon"></i>
            </button>
            <div className="dropdown-menu">
              <Link to="/career-roadmap" className="dropdown-item">
                <div className="dropdown-icon" style={{ color: '#00d2ff', background: 'rgba(0, 210, 255, 0.15)' }}>
                  <i className="fas fa-map-signs"></i>
                </div>
                <div>
                  <div className="dropdown-title">AI Career Roadmap</div>
                  <div className="dropdown-desc">Skill gap milestones & learning roadmap</div>
                </div>
              </Link>
              <Link to="/ai-outreach" className="dropdown-item">
                <div className="dropdown-icon" style={{ color: '#38bdf8', background: 'rgba(56, 189, 248, 0.15)' }}>
                  <i className="fas fa-paper-plane"></i>
                </div>
                <div>
                  <div className="dropdown-title">Outreach & Cover Letters</div>
                  <div className="dropdown-desc">Cold emails & high-acceptance LinkedIn notes</div>
                </div>
              </Link>
              <Link to="/portfolio" className="dropdown-item">
                <div className="dropdown-icon" style={{ color: '#ec4899', background: 'rgba(236, 72, 153, 0.15)' }}>
                  <i className="fas fa-laptop-code"></i>
                </div>
                <div>
                  <div className="dropdown-title">Developer Portfolio</div>
                  <div className="dropdown-desc">1-click GitHub sync with live recruiter inbox</div>
                </div>
              </Link>
            </div>
          </div>
        </div>

        {/* User / Authentication Actions */}
        <div className="nav-actions">
          {username ? (
            <div className="user-profile-badge">
              <span className="user-avatar">
                {username.charAt(0).toUpperCase()}
              </span>
              <span className="user-name">{username}</span>
              <button onClick={handleLogout} className="logout-btn" title="Sign Out">
                <i className="fas fa-sign-out-alt"></i>
              </button>
            </div>
          ) : (
            <Link to="/login" className="user-btn">
              <span>Sign In</span>
              <i className="fas fa-arrow-right"></i>
            </Link>
          )}

          {/* Mobile Menu Hamburger Toggle */}
          <button
            type="button"
            className="menu-toggle"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle navigation"
          >
            <i className={`fas ${isOpen ? 'fa-times' : 'fa-bars'}`}></i>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
