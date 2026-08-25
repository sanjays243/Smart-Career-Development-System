import React, { useState, useEffect } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [username, setUsername] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const user = localStorage.getItem('username');
    if (user) {
      setUsername(user);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('username');
    setUsername('');
    navigate('/login');
  };

  return (
    <nav className="react-navbar">
      <div className="logo-container">
        <img src="/logo.png" alt="Logo" className="logo-img" />
        <Link to="/" className="logo-text">Smart Career Coach</Link>
      </div>

      <div className={`nav-links ${isOpen ? 'open' : ''}`}>
        <NavLink to="/" onClick={() => setIsOpen(false)}>Home</NavLink>
        <NavLink to="/ats-resume" onClick={() => setIsOpen(false)}>ATS Resume</NavLink>
        <NavLink to="/resume-builder" onClick={() => setIsOpen(false)}>Resume Builder</NavLink>
        <NavLink to="/mock-interview" onClick={() => setIsOpen(false)}>Mock Interview</NavLink>
        <NavLink to="/portfolio" onClick={() => setIsOpen(false)}>Portfolio</NavLink>
        <NavLink to="/self-intro" onClick={() => setIsOpen(false)}>Self Intro</NavLink>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {username ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontWeight: 600, fontSize: '0.9rem', color: '#2c3e50' }}>
              👤 {username}
            </span>
            <button onClick={handleLogout} className="btn btn-secondary" style={{ padding: '6px 14px', fontSize: '0.85rem' }}>
              Logout
            </button>
          </div>
        ) : (
          <Link to="/login" className="user-btn">
            Login / Sign Up
          </Link>
        )}

        <div className="menu-toggle" onClick={() => setIsOpen(!isOpen)}>
          <i className={`fas ${isOpen ? 'fa-times' : 'fa-bars'}`}></i>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
