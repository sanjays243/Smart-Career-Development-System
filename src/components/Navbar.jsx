import React, { useState, useEffect, useRef } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  FileSearch,
  FileText,
  Mic,
  Volume2,
  Map,
  Briefcase,
  Send,
  BarChart3,
  ArrowRight,
  LogOut,
  Menu,
  X
} from 'lucide-react';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [username, setUsername] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const navRef = useRef(null);

  useEffect(() => {
    const user = localStorage.getItem('username');
    if (user) setUsername(user);
  }, []);

  useEffect(() => {
    setIsOpen(false);
    setOpenDropdown(null);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('username');
    localStorage.removeItem('token');
    setUsername('');
    navigate('/login');
  };

  const isResumeActive = ['/ats-resume', '/resume-builder'].includes(location.pathname);
  const isInterviewActive = ['/mock-interview', '/self-intro'].includes(location.pathname);
  const isCareerActive = ['/career-roadmap', '/portfolio', '/ai-outreach', '/dashboard'].includes(location.pathname);

  const toggleDropdown = (menuName) => {
    setOpenDropdown(openDropdown === menuName ? null : menuName);
  };

  return (
    <nav className="react-navbar" ref={navRef}>
      <div className="navbar-inner">
        <Link to="/" className="logo-container">
          <img src="/logo.png" alt="Smart Career Coach Logo" className="logo-img" />
          <span className="logo-text">Smart Career Coach</span>
        </Link>

        <div className={`nav-links ${isOpen ? 'open' : ''}`}>
          <NavLink
            to="/"
            className={({ isActive }) => `nav-link-item ${isActive ? 'nav-item-active' : ''}`}
          >
            Home
          </NavLink>

          {/* Resume Suite Dropdown */}
          <div
            className={`nav-dropdown-wrapper ${openDropdown === 'resume' ? 'dropdown-open' : ''}`}
            onMouseEnter={() => window.innerWidth > 960 && setOpenDropdown('resume')}
            onMouseLeave={() => window.innerWidth > 960 && setOpenDropdown(null)}
          >
            <button
              type="button"
              className={`nav-dropdown-trigger ${isResumeActive ? 'nav-item-active' : ''}`}
              onClick={() => toggleDropdown('resume')}
              aria-expanded={openDropdown === 'resume'}
            >
              <span>Resume Suite</span>
              <ChevronDown size={15} className={`dropdown-arrow ${openDropdown === 'resume' ? 'arrow-rotate' : ''}`} />
            </button>

            <div className={`nav-dropdown-menu ${openDropdown === 'resume' ? 'show-menu' : ''}`}>
              <NavLink to="/ats-resume" className="dropdown-link">
                <div className="dropdown-icon-box"><FileSearch size={18} /></div>
                <div className="dropdown-content">
                  <span className="dropdown-title">ATS Scanner</span>
                  <span className="dropdown-desc">Analyze score & STAR bullet optimization</span>
                </div>
              </NavLink>

              <NavLink to="/resume-builder" className="dropdown-link">
                <div className="dropdown-icon-box"><FileText size={18} /></div>
                <div className="dropdown-content">
                  <span className="dropdown-title">Resume Builder</span>
                  <span className="dropdown-desc">Live generator with print-ready PDF export</span>
                </div>
              </NavLink>
            </div>
          </div>

          {/* Interview Prep Dropdown */}
          <div
            className={`nav-dropdown-wrapper ${openDropdown === 'interview' ? 'dropdown-open' : ''}`}
            onMouseEnter={() => window.innerWidth > 960 && setOpenDropdown('interview')}
            onMouseLeave={() => window.innerWidth > 960 && setOpenDropdown(null)}
          >
            <button
              type="button"
              className={`nav-dropdown-trigger ${isInterviewActive ? 'nav-item-active' : ''}`}
              onClick={() => toggleDropdown('interview')}
              aria-expanded={openDropdown === 'interview'}
            >
              <span>Interview Prep</span>
              <ChevronDown size={15} className={`dropdown-arrow ${openDropdown === 'interview' ? 'arrow-rotate' : ''}`} />
            </button>

            <div className={`nav-dropdown-menu ${openDropdown === 'interview' ? 'show-menu' : ''}`}>
              <NavLink to="/mock-interview" className="dropdown-link">
                <div className="dropdown-icon-box"><Mic size={18} /></div>
                <div className="dropdown-content">
                  <span className="dropdown-title">Voice Mock Interview</span>
                  <span className="dropdown-desc">Simulated technical rounds with speech input</span>
                </div>
              </NavLink>

              <NavLink to="/self-intro" className="dropdown-link">
                <div className="dropdown-icon-box"><Volume2 size={18} /></div>
                <div className="dropdown-content">
                  <span className="dropdown-title">Self-Introduction & Pitch</span>
                  <span className="dropdown-desc">60-second elevator speech with audio reader</span>
                </div>
              </NavLink>
            </div>
          </div>

          {/* Career Growth Dropdown */}
          <div
            className={`nav-dropdown-wrapper ${openDropdown === 'growth' ? 'dropdown-open' : ''}`}
            onMouseEnter={() => window.innerWidth > 960 && setOpenDropdown('growth')}
            onMouseLeave={() => window.innerWidth > 960 && setOpenDropdown(null)}
          >
            <button
              type="button"
              className={`nav-dropdown-trigger ${isCareerActive ? 'nav-item-active' : ''}`}
              onClick={() => toggleDropdown('growth')}
              aria-expanded={openDropdown === 'growth'}
            >
              <span>Career Growth</span>
              <ChevronDown size={15} className={`dropdown-arrow ${openDropdown === 'growth' ? 'arrow-rotate' : ''}`} />
            </button>

            <div className={`nav-dropdown-menu ${openDropdown === 'growth' ? 'show-menu' : ''}`}>
              <NavLink to="/career-roadmap" className="dropdown-link">
                <div className="dropdown-icon-box"><Map size={18} /></div>
                <div className="dropdown-content">
                  <span className="dropdown-title">Career Roadmap</span>
                  <span className="dropdown-desc">Milestone progression planner</span>
                </div>
              </NavLink>

              <NavLink to="/portfolio" className="dropdown-link">
                <div className="dropdown-icon-box"><Briefcase size={18} /></div>
                <div className="dropdown-content">
                  <span className="dropdown-title">Developer Portfolio</span>
                  <span className="dropdown-desc">GitHub sync & recruiter inbox</span>
                </div>
              </NavLink>

              <NavLink to="/ai-outreach" className="dropdown-link">
                <div className="dropdown-icon-box"><Send size={18} /></div>
                <div className="dropdown-content">
                  <span className="dropdown-title">Cover Letter & Outreach</span>
                  <span className="dropdown-desc">Cold emails & LinkedIn messages</span>
                </div>
              </NavLink>

              <NavLink to="/dashboard" className="dropdown-link">
                <div className="dropdown-icon-box"><BarChart3 size={18} /></div>
                <div className="dropdown-content">
                  <span className="dropdown-title">Analytics & Job Tracker</span>
                  <span className="dropdown-desc">Track applications & readiness score</span>
                </div>
              </NavLink>
            </div>
          </div>
        </div>

        <div className="nav-actions">
          {username ? (
            <div className="user-profile-badge">
              <span className="user-avatar">{username.charAt(0).toUpperCase()}</span>
              <span className="user-name">{username}</span>
              <button onClick={handleLogout} className="logout-btn" title="Sign Out">
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <Link to="/login" className="nav-signin-btn">
              <span>Sign In</span>
              <ArrowRight size={16} />
            </Link>
          )}

          <button
            type="button"
            className="menu-toggle"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle navigation"
          >
            {isOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
