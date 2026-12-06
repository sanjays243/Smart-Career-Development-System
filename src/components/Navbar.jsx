import React, { useState, useEffect, useRef } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [username, setUsername] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const navRef = useRef(null);

  useEffect(() => {
    const user = localStorage.getItem('username');
    if (user) {
      setUsername(user);
    }
  }, []);

  // Close mobile drawer and dropdowns on route change
  useEffect(() => {
    setIsOpen(false);
    setOpenDropdown(null);
  }, [location.pathname]);

  // Click outside listener to close dropdowns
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
  const isHomeActive = location.pathname === '/';

  const toggleDropdown = (menuName) => {
    setOpenDropdown(openDropdown === menuName ? null : menuName);
  };

  return (
    <nav className="react-navbar" ref={navRef}>
      <div className="navbar-inner">
        {/* Brand Logo & Title */}
        <Link to="/" className="logo-container">
          <img src="/logo.png" alt="Smart Career Coach Logo" className="logo-img" />
          <span className="logo-text">Smart Career Coach</span>
        </Link>

        {/* Navigation Links matching Image 1 */}
        <div className={`nav-links ${isOpen ? 'open' : ''}`}>
          {/* Home */}
          <NavLink
            to="/"
            className={({ isActive }) =>
              `nav-link-item ${isActive ? 'nav-item-active' : ''}`
            }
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
              <i className={`fas fa-chevron-down dropdown-arrow ${openDropdown === 'resume' ? 'arrow-rotate' : ''}`}></i>
            </button>

            <div className={`nav-dropdown-menu ${openDropdown === 'resume' ? 'show-menu' : ''}`}>
              <NavLink to="/ats-resume" className="dropdown-link">
                <div className="dropdown-icon-box">
                  <i className="fas fa-file-shield"></i>
                </div>
                <div className="dropdown-content">
                  <span className="dropdown-title">ATS Scanner</span>
                  <span className="dropdown-desc">Analyze score & STAR bullet optimization</span>
                </div>
              </NavLink>

              <NavLink to="/resume-builder" className="dropdown-link">
                <div className="dropdown-icon-box">
                  <i className="fas fa-file-signature"></i>
                </div>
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
              <i className={`fas fa-chevron-down dropdown-arrow ${openDropdown === 'interview' ? 'arrow-rotate' : ''}`}></i>
            </button>

            <div className={`nav-dropdown-menu ${openDropdown === 'interview' ? 'show-menu' : ''}`}>
              <NavLink to="/mock-interview" className="dropdown-link">
                <div className="dropdown-icon-box">
                  <i className="fas fa-microphone"></i>
                </div>
                <div className="dropdown-content">
                  <span className="dropdown-title">Voice Mock Interview</span>
                  <span className="dropdown-desc">Simulated technical rounds with speech AI</span>
                </div>
              </NavLink>

              <NavLink to="/self-intro" className="dropdown-link">
                <div className="dropdown-icon-box">
                  <i className="fas fa-bullhorn"></i>
                </div>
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
              <i className={`fas fa-chevron-down dropdown-arrow ${openDropdown === 'growth' ? 'arrow-rotate' : ''}`}></i>
            </button>

            <div className={`nav-dropdown-menu ${openDropdown === 'growth' ? 'show-menu' : ''}`}>
              <NavLink to="/career-roadmap" className="dropdown-link">
                <div className="dropdown-icon-box">
                  <i className="fas fa-map-signs"></i>
                </div>
                <div className="dropdown-content">
                  <span className="dropdown-title">AI Career Roadmap</span>
                  <span className="dropdown-desc">Personalized milestone progression planner</span>
                </div>
              </NavLink>

              <NavLink to="/portfolio" className="dropdown-link">
                <div className="dropdown-icon-box">
                  <i className="fas fa-briefcase"></i>
                </div>
                <div className="dropdown-content">
                  <span className="dropdown-title">Developer Portfolio</span>
                  <span className="dropdown-desc">1-click GitHub sync & public hosting</span>
                </div>
              </NavLink>

              <NavLink to="/ai-outreach" className="dropdown-link">
                <div className="dropdown-icon-box">
                  <i className="fas fa-paper-plane"></i>
                </div>
                <div className="dropdown-content">
                  <span className="dropdown-title">AI Cover Letter & Outreach</span>
                  <span className="dropdown-desc">High-impact emails & LinkedIn messages</span>
                </div>
              </NavLink>

              <NavLink to="/dashboard" className="dropdown-link">
                <div className="dropdown-icon-box">
                  <i className="fas fa-chart-line"></i>
                </div>
                <div className="dropdown-content">
                  <span className="dropdown-title">Career Analytics & Job Tracker</span>
                  <span className="dropdown-desc">Track applications, ATS trends & readiness</span>
                </div>
              </NavLink>
            </div>
          </div>
        </div>

        {/* Right Actions Area */}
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
            <Link to="/login" className="nav-signin-btn">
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
