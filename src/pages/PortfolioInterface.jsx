import React, { useState, useRef, useEffect } from 'react';
import { useParams } from 'react-router-dom';

const PORTFOLIO_TEMPLATES = [
  {
    id: 'modern',
    name: 'Modern Developer Minimalist',
    img: '/PORTFOLIO PAGE1.jpg',
    desc: 'Sleek, dark-mode portfolio template for full stack developers with clean typography and grid sections.',
    accentColor: '#38bdf8',
    bg: '#0f172a',
    textColor: '#f8fafc'
  },
  {
    id: 'creative',
    name: 'Creative Glassmorphism',
    img: '/Portfolio-img-3.jpg',
    desc: 'Vibrant, glassmorphism layout with smooth cards and project showcase highlights.',
    accentColor: '#a855f7',
    bg: '#18181b',
    textColor: '#fafafa'
  },
  {
    id: 'executive',
    name: 'Clean Executive Suite',
    img: '/atsbg.jpg',
    desc: 'Professional corporate portfolio layout featuring clean contrast, tech badges, and contact details.',
    accentColor: '#10b981',
    bg: '#f8fafc',
    textColor: '#1e293b'
  }
];

const PortfolioInterface = () => {
  const { username } = useParams();
  const [selectedTemplate, setSelectedTemplate] = useState(PORTFOLIO_TEMPLATES[0]);
  const [isGenerated, setIsGenerated] = useState(true);

  // Portfolio user data state
  const [profile, setProfile] = useState({
    name: 'Sanjay S',
    title: 'Full Stack Software Engineer',
    bio: 'Passionate developer dedicated to building responsive, scalable web applications with React, Node.js, and SQL databases.',
    email: 'sanjay@example.com',
    phone: '+91 98765 43210',
    location: 'Chennai, India',
    github: 'https://github.com',
    linkedin: 'https://linkedin.com',
    skills: 'React, JavaScript, Node.js, Express, MySQL, HTML5, CSS3, REST APIs',
    project1Title: 'Smart Career Coach Portal',
    project1Desc: 'AI-assisted career growth platform featuring ATS resume scanning, live resume builder, and mock interview practice.',
    project2Title: 'E-Commerce Analytics Dashboard',
    project2Desc: 'Real-time metrics platform visualizing sales conversions, inventory levels, and customer insights.'
  });

  const previewRef = useRef(null);

  useEffect(() => {
    if (username) {
      fetch(`/api/portfolio/public/${username}`)
        .then(res => res.json())
        .then(data => {
          if (data.success && data.portfolio) {
            const raw = typeof data.portfolio.portfolio_data === 'string'
              ? JSON.parse(data.portfolio.portfolio_data)
              : data.portfolio.portfolio_data;
            if (raw) setProfile(raw);
            const tmpl = PORTFOLIO_TEMPLATES.find(t => t.id === data.portfolio.template_id);
            if (tmpl) setSelectedTemplate(tmpl);
          }
        })
        .catch(err => console.error('Error fetching public portfolio:', err));
    }
  }, [username]);

  const handleSelectTemplate = (tmpl) => {
    setSelectedTemplate(tmpl);
    setIsGenerated(true);
    setTimeout(() => {
      previewRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const [saving, setSaving] = useState(false);

  const handleSavePortfolio = async () => {
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch('/api/portfolio/save', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          templateId: selectedTemplate.id,
          profileData: profile
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        alert(`✅ Portfolio saved successfully! Your shareable link: ${window.location.origin}${data.publicUrl}`);
      } else {
        alert(data.message || 'Failed to save portfolio.');
      }
    } catch (err) {
      alert('Could not connect to backend server.');
    } finally {
      setSaving(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div style={{ padding: '40px 5%', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
        color: '#fff',
        padding: '40px 30px',
        borderRadius: '20px',
        textAlign: 'center',
        marginBottom: '40px',
        boxShadow: '0 10px 25px rgba(15, 23, 42, 0.2)'
      }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '10px' }}>Portfolio Template Showcase & Generator</h1>
        <p style={{ fontSize: '1.1rem', color: '#94a3b8' }}>
          Select your favorite template below to instantly generate a custom interactive developer portfolio.
        </p>
      </div>

      {/* Template Selection Grid */}
      <h2 style={{ fontSize: '1.8rem', color: '#1e293b', marginBottom: '20px', fontWeight: 700 }}>
        1. Select Portfolio Template
      </h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '30px', marginBottom: '50px' }}>
        {PORTFOLIO_TEMPLATES.map((tmpl) => {
          const isSelected = selectedTemplate.id === tmpl.id;
          return (
            <div
              key={tmpl.id}
              onClick={() => handleSelectTemplate(tmpl)}
              style={{
                background: '#fff',
                borderRadius: '16px',
                overflow: 'hidden',
                boxShadow: isSelected ? `0 0 0 4px ${tmpl.accentColor}, 0 10px 25px rgba(0,0,0,0.12)` : '0 4px 15px rgba(0,0,0,0.05)',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}
            >
              <div style={{ height: '210px', overflow: 'hidden', background: '#f1f5f9', position: 'relative' }}>
                <img src={tmpl.img} alt={tmpl.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                {isSelected && (
                  <span style={{
                    position: 'absolute',
                    top: '15px',
                    right: '15px',
                    background: tmpl.accentColor,
                    color: '#fff',
                    padding: '6px 14px',
                    borderRadius: '20px',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    boxShadow: '0 4px 10px rgba(0,0,0,0.2)'
                  }}>
                    Active Choice
                  </span>
                )}
              </div>
              <div style={{ padding: '25px' }}>
                <span style={{ color: tmpl.accentColor, fontWeight: 700, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
                  Template Option
                </span>
                <h3 style={{ fontSize: '1.3rem', color: '#1e293b', margin: '6px 0 10px' }}>{tmpl.name}</h3>
                <p style={{ color: '#64748b', fontSize: '0.9rem', lineHeight: '1.6', marginBottom: '20px' }}>{tmpl.desc}</p>
                <button
                  className="btn"
                  onClick={() => handleSelectTemplate(tmpl)}
                  style={{
                    width: '100%',
                    background: isSelected ? tmpl.accentColor : '#334155',
                    color: '#fff',
                    border: 'none',
                    padding: '12px',
                    fontWeight: 600
                  }}
                >
                  {isSelected ? '✓ Currently Selected' : 'Go to Portfolio Generator →'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive Form & Customizer */}
      <h2 style={{ fontSize: '1.8rem', color: '#1e293b', marginBottom: '20px', fontWeight: 700 }}>
        2. Customize Your Portfolio Details
      </h2>

      <div style={{ background: '#fff', padding: '35px', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.06)', marginBottom: '50px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '20px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Full Name</label>
            <input type="text" name="name" value={profile.name} onChange={handleChange} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Professional Title</label>
            <input type="text" name="title" value={profile.title} onChange={handleChange} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Email</label>
            <input type="email" name="email" value={profile.email} onChange={handleChange} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
          </div>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>About Me / Summary</label>
          <textarea name="bio" rows="3" value={profile.bio} onChange={handleChange} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', resize: 'vertical' }}></textarea>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Technical Skills (Comma separated)</label>
          <input type="text" name="skills" value={profile.skills} onChange={handleChange} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginBottom: '25px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Project 1 Name</label>
            <input type="text" name="project1Title" value={profile.project1Title} onChange={handleChange} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', marginBottom: '8px' }} />
            <textarea name="project1Desc" rows="2" value={profile.project1Desc} onChange={handleChange} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}></textarea>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Project 2 Name</label>
            <input type="text" name="project2Title" value={profile.project2Title} onChange={handleChange} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', marginBottom: '8px' }} />
            <textarea name="project2Desc" rows="2" value={profile.project2Desc} onChange={handleChange} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}></textarea>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
          <button
            onClick={() => {
              setIsGenerated(true);
              previewRef.current?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="btn"
            style={{ background: selectedTemplate.accentColor }}
          >
            🚀 View Generated Portfolio Below
          </button>
          <button
            onClick={handleSavePortfolio}
            disabled={saving}
            className="btn"
            style={{ background: '#3b82f6' }}
          >
            {saving ? 'Saving...' : '💾 Save & Publish to Database'}
          </button>
          <button onClick={handlePrint} className="btn btn-secondary">
            🖨️ Print / Save PDF
          </button>
        </div>
      </div>

      {/* Generated Portfolio View Section */}
      <div ref={previewRef} style={{ scrollMarginTop: '100px' }}>
        <h2 style={{ fontSize: '1.8rem', color: '#1e293b', marginBottom: '20px', fontWeight: 700 }}>
          3. Live Generated Portfolio Preview
        </h2>

        <div style={{
          background: selectedTemplate.bg,
          color: selectedTemplate.textColor,
          borderRadius: '20px',
          padding: '50px 8%',
          boxShadow: '0 15px 35px rgba(0,0,0,0.15)',
          border: `2px solid ${selectedTemplate.accentColor}`,
          transition: 'all 0.4s ease'
        }}>
          {/* Header section */}
          <div style={{ textAlign: 'center', marginBottom: '50px' }}>
            <span style={{
              background: `${selectedTemplate.accentColor}22`,
              color: selectedTemplate.accentColor,
              padding: '6px 16px',
              borderRadius: '20px',
              fontWeight: 700,
              fontSize: '0.85rem',
              letterSpacing: '1px',
              textTransform: 'uppercase'
            }}>
              {selectedTemplate.name}
            </span>
            <h1 style={{ fontSize: '3rem', fontWeight: 800, margin: '15px 0 10px', color: selectedTemplate.textColor }}>
              {profile.name}
            </h1>
            <h3 style={{ fontSize: '1.4rem', color: selectedTemplate.accentColor, fontWeight: 600, marginBottom: '20px' }}>
              {profile.title}
            </h3>
            <p style={{ maxWidth: '700px', margin: '0 auto 25px', fontSize: '1.1rem', lineHeight: '1.7', opacity: 0.9 }}>
              {profile.bio}
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', fontSize: '0.95rem', opacity: 0.8 }}>
              <span><i className="fas fa-envelope"></i> {profile.email}</span>
              <span><i className="fas fa-phone"></i> {profile.phone}</span>
              <span><i className="fas fa-map-marker-alt"></i> {profile.location}</span>
            </div>
          </div>

          {/* Skills Section */}
          <div style={{ marginBottom: '50px' }}>
            <h2 style={{
              fontSize: '1.5rem',
              color: selectedTemplate.accentColor,
              borderBottom: `2px solid ${selectedTemplate.accentColor}`,
              paddingBottom: '8px',
              marginBottom: '20px',
              fontWeight: 700
            }}>
              Technical Skills & Tools
            </h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              {profile.skills.split(',').map((skill, i) => (
                <span
                  key={i}
                  style={{
                    background: `${selectedTemplate.accentColor}25`,
                    color: selectedTemplate.textColor,
                    border: `1px solid ${selectedTemplate.accentColor}55`,
                    padding: '8px 18px',
                    borderRadius: '8px',
                    fontWeight: 600,
                    fontSize: '0.95rem'
                  }}
                >
                  {skill.trim()}
                </span>
              ))}
            </div>
          </div>

          {/* Featured Projects Section */}
          <div>
            <h2 style={{
              fontSize: '1.5rem',
              color: selectedTemplate.accentColor,
              borderBottom: `2px solid ${selectedTemplate.accentColor}`,
              paddingBottom: '8px',
              marginBottom: '25px',
              fontWeight: 700
            }}>
              Featured Projects
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '25px' }}>
              <div style={{
                background: selectedTemplate.id === 'modern' ? '#1e293b' : (selectedTemplate.id === 'creative' ? '#27272a' : '#ffffff'),
                padding: '25px',
                borderRadius: '14px',
                border: '1px solid rgba(255,255,255,0.1)',
                boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
              }}>
                <h3 style={{ fontSize: '1.3rem', marginBottom: '10px', color: selectedTemplate.textColor }}>{profile.project1Title}</h3>
                <p style={{ fontSize: '0.95rem', lineHeight: '1.6', opacity: 0.85, marginBottom: '15px' }}>{profile.project1Desc}</p>
                <a href="#" style={{ color: selectedTemplate.accentColor, fontWeight: 600, fontSize: '0.9rem' }}>
                  Live Demo →
                </a>
              </div>

              <div style={{
                background: selectedTemplate.id === 'modern' ? '#1e293b' : (selectedTemplate.id === 'creative' ? '#27272a' : '#ffffff'),
                padding: '25px',
                borderRadius: '14px',
                border: '1px solid rgba(255,255,255,0.1)',
                boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
              }}>
                <h3 style={{ fontSize: '1.3rem', marginBottom: '10px', color: selectedTemplate.textColor }}>{profile.project2Title}</h3>
                <p style={{ fontSize: '0.95rem', lineHeight: '1.6', opacity: 0.85, marginBottom: '15px' }}>{profile.project2Desc}</p>
                <a href="#" style={{ color: selectedTemplate.accentColor, fontWeight: 600, fontSize: '0.9rem' }}>
                  Live Demo →
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PortfolioInterface;
