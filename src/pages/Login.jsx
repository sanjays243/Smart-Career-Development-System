import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [isRightPanelActive, setIsRightPanelActive] = useState(false);
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginData)
      });

      const data = await res.json().catch(() => null);

      if (res.ok && data) {
        alert(`Welcome back, ${data.name}!`);
        localStorage.setItem('username', data.name);
        if (data.token) localStorage.setItem('token', data.token);
        navigate('/');
        window.location.reload();
      } else {
        alert(typeof data === 'string' ? data : (data?.message || 'Login failed. Please check credentials.'));
      }
    } catch (err) {
      alert('Unable to connect to backend server. (Ensure Express server is running on port 5000)');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(registerData)
      });

      if (res.ok) {
        alert('✅ Registration successful! Please Sign In.');
        setIsRightPanelActive(false);
      } else {
        alert('❌ Registration failed.');
      }
    } catch (err) {
      alert('Unable to connect to backend server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '80vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 20px'
    }}>
      <div style={{
        background: 'rgba(19, 31, 55, 0.95)',
        borderRadius: '24px',
        border: '1px solid rgba(56, 189, 248, 0.25)',
        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6), 0 0 30px rgba(56, 189, 248, 0.15)',
        width: '820px',
        maxWidth: '100%',
        minHeight: '490px',
        display: 'flex',
        overflow: 'hidden',
        position: 'relative',
        backdropFilter: 'blur(16px)'
      }}>
        {/* Sign In Form */}
        <div style={{
          width: '50%',
          padding: '45px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          transition: 'all 0.4s ease'
        }}>
          <h2 style={{ fontSize: '2rem', color: '#ffffff', marginBottom: '8px', fontWeight: 800 }}>Sign In</h2>
          <p style={{ color: '#94a3b8', fontSize: '0.92rem', marginBottom: '25px' }}>Access your Smart Career AI account</p>

          <form onSubmit={handleLoginSubmit}>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>Email Address</label>
              <input
                type="email"
                required
                value={loginData.email}
                onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                placeholder="name@example.com"
              />
            </div>

            <div style={{ marginBottom: '22px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>Password</label>
              <input
                type="password"
                required
                value={loginData.password}
                onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              className="btn"
              disabled={loading}
              style={{
                width: '100%',
                padding: '13px',
                fontSize: '1rem',
                fontWeight: 700,
                background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
                boxShadow: '0 4px 15px rgba(79, 70, 229, 0.4)'
              }}
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>
        </div>

        {/* Panel Banner */}
        <div style={{
          width: '50%',
          background: 'linear-gradient(135deg, #09101f 0%, #0d1e3d 100%)',
          color: '#fff',
          padding: '45px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          textAlign: 'center',
          borderLeft: '1px solid rgba(255, 255, 255, 0.08)'
        }}>
          <img src="/logo.png" alt="Emblem" style={{ width: '65px', height: '65px', marginBottom: '18px', filter: 'drop-shadow(0 0 15px rgba(56, 189, 248, 0.5))' }} />
          {!isRightPanelActive ? (
            <>
              <h2 style={{ fontSize: '1.8rem', marginBottom: '10px', color: '#ffffff', fontWeight: 800 }}>New to Platform?</h2>
              <p style={{ color: '#94a3b8', fontSize: '0.92rem', marginBottom: '25px', lineHeight: '1.6' }}>
                Join to unlock ATS scoring, voice mock interviews, 1-click GitHub portfolio hosting, and cold outreach generators.
              </p>
              <button
                onClick={() => setIsRightPanelActive(true)}
                className="btn"
                style={{
                  background: 'rgba(56, 189, 248, 0.15)',
                  border: '1px solid rgba(56, 189, 248, 0.4)',
                  color: '#38bdf8',
                  padding: '10px 24px',
                  fontWeight: 700
                }}
              >
                Create Free Account
              </button>
            </>
          ) : (
            <>
              <h2 style={{ fontSize: '1.8rem', marginBottom: '10px', color: '#ffffff', fontWeight: 800 }}>Welcome Back!</h2>
              <p style={{ color: '#94a3b8', fontSize: '0.92rem', marginBottom: '25px', lineHeight: '1.6' }}>
                Already registered? Sign in to access your interview scorecards and career roadmap.
              </p>
              <button
                onClick={() => setIsRightPanelActive(false)}
                className="btn"
                style={{
                  background: 'rgba(56, 189, 248, 0.15)',
                  border: '1px solid rgba(56, 189, 248, 0.4)',
                  color: '#38bdf8',
                  padding: '10px 24px',
                  fontWeight: 700
                }}
              >
                Sign In Instead
              </button>
            </>
          )}
        </div>

        {/* Overlay Register Form */}
        {isRightPanelActive && (
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '50%',
            height: '100%',
            background: 'rgba(19, 31, 55, 0.98)',
            padding: '45px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            zIndex: 10
          }}>
            <h2 style={{ fontSize: '2rem', color: '#ffffff', marginBottom: '8px', fontWeight: 800 }}>Create Account</h2>
            <p style={{ color: '#94a3b8', fontSize: '0.92rem', marginBottom: '25px' }}>Enter your details to register</p>

            <form onSubmit={handleRegisterSubmit}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>Full Name</label>
                <input
                  type="text"
                  required
                  value={registerData.name}
                  onChange={(e) => setRegisterData({ ...registerData, name: e.target.value })}
                  placeholder="Your Name"
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>Email Address</label>
                <input
                  type="email"
                  required
                  value={registerData.email}
                  onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                  placeholder="name@example.com"
                />
              </div>

              <div style={{ marginBottom: '22px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>Create Password</label>
                <input
                  type="password"
                  required
                  value={registerData.password}
                  onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                  placeholder="••••••••"
                />
              </div>

              <button
                type="submit"
                className="btn"
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '13px',
                  fontSize: '1rem',
                  fontWeight: 700,
                  background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
                  boxShadow: '0 4px 15px rgba(79, 70, 229, 0.4)'
                }}
              >
                {loading ? 'Creating Account...' : 'Register'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;
