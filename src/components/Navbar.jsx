import React, { useState, useEffect } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [username, setUsername] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const user = localStorage.getItem('username');
    if (user) {
      setUsername(user);
    }
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    localStorage.removeItem('username');
    localStorage.removeItem('token');
    setUsername('');
    navigate('/login');
  };

  return (
    <nav className="react-navbar">
      <div className="navbar-inner">
        {/* Brand Logo matching reference */}
        <Link to="/" className="logo-container">
          <img src="/logo.png" alt="Smart Career Coach Logo" className="logo-img" />
          <span className="logo-text">Smart Career Coach</span>
        </Link>

        {/* Navigation Links matching Image 2 */}
        <div className={`nav-links ${isOpen ? 'open' : ''}`}>
          <NavLink
            to="/"
            className={({ isActive }) =>
              `nav-link-item ${isActive ? 'nav-pill-active' : ''}`
            }
          >
            Home
          </NavLink>

          <NavLink
            to="/ats-resume"
            className={({ isActive }) =>
              `nav-link-item ${isActive ? 'nav-pill-active' : ''}`
            }
          >
            ATS Scanner
          </NavLink>

          <NavLink
            to="/resume-builder"
            className={({ isActive }) =>
              `nav-link-item ${isActive ? 'nav-pill-active' : ''}`
            }
          >
            Resume Builder
          </NavLink>

          <NavLink
            to="/mock-interview"
            className={({ isActive }) =>
              `nav-link-item ${isActive ? 'nav-pill-active' : ''}`
            }
          >
            Voice Interview
          </NavLink>

          <NavLink
            to="/portfolio"
            className={({ isActive }) =>
              `nav-link-item nav-link-dark ${isActive ? 'nav-pill-active' : ''}`
            }
          >
            Portfolio
          </NavLink>

          <NavLink
            to="/career-roadmap"
            className={({ isActive }) =>
              `nav-link-item nav-link-dark ${isActive ? 'nav-pill-active' : ''}`
            }
          >
            AI Roadmap
          </NavLink>

          <NavLink
            to="/ai-outreach"
            className={({ isActive }) =>
              `nav-link-item nav-link-dark ${isActive ? 'nav-pill-active' : ''}`
            }
          >
            AI Outreach
          </NavLink>
        </div>

        {/* Actions Area */}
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
            <Link to="/login" className="get-started-btn">
              <span>Get Started</span>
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
