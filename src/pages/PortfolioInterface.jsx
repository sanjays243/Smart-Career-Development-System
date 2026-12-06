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
    cardBg: '#1e293b',
    textColor: '#f8fafc'
  },
  {
    id: 'creative',
    name: 'Cyberpunk Neon Glass',
    img: '/Portfolio-img-3.jpg',
    desc: 'Vibrant layout with neon accents, gradient borders, and modern interactive project cards.',
    accentColor: '#a855f7',
    bg: '#18181b',
    cardBg: '#27272a',
    textColor: '#fafafa'
  },
  {
    id: 'executive',
    name: 'Clean Executive Suite',
    img: '/atsbg.jpg',
    desc: 'Professional corporate portfolio layout featuring clean contrast, tech badges, and contact details.',
    accentColor: '#10b981',
    bg: '#f8fafc',
    cardBg: '#ffffff',
    textColor: '#1e293b'
  }
];

const PortfolioInterface = () => {
  const { username } = useParams();
  const [selectedTemplate, setSelectedTemplate] = useState(PORTFOLIO_TEMPLATES[0]);
  const [isGenerated, setIsGenerated] = useState(true);

  // GitHub Sync state
  const [githubUser, setGithubUser] = useState('');
  const [syncingGithub, setSyncingGithub] = useState(false);
  const [publishedUrl, setPublishedUrl] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  // Recruiter contact form state
  const [recruiterName, setRecruiterName] = useState('');
  const [recruiterEmail, setRecruiterEmail] = useState('');
  const [contactMsg, setContactMsg] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);
  const [msgSent, setMsgSent] = useState(false);

  // Live Recruiter Inbox state
  const [inboxMessages, setInboxMessages] = useState([]);
  const [loadingInbox, setLoadingInbox] = useState(false);

  // Portfolio user data state
  const [profile, setProfile] = useState({
    name: 'Sanjay S',
    title: 'Full Stack Software Engineer',
    bio: 'Passionate developer dedicated to building responsive, scalable web applications with React, Node.js, and SQL databases.',
    avatar: '',
    email: 'sanjay@example.com',
    phone: '+91 98765 43210',
    location: 'Chennai, India',
    github: 'https://github.com',
    linkedin: 'https://linkedin.com',
    skills: 'React, JavaScript, Node.js, Express, MySQL, HTML5, CSS3, REST APIs, Git',
    projects: [
      {
        title: 'Smart Career Coach Portal',
        description: 'AI-assisted career growth platform featuring ATS resume scanning, live resume builder, and mock interview practice.',
        tech: 'React, Node.js, Express, MySQL',
        link: 'https://github.com'
      },
      {
        title: 'E-Commerce Analytics Dashboard',
        description: 'Real-time metrics platform visualizing sales conversions, inventory levels, and customer insights.',
        tech: 'React, Recharts, Express, REST API',
        link: 'https://github.com'
      }
    ]
  });

  const previewRef = useRef(null);

  const loadInbox = async () => {
    setLoadingInbox(true);
    try {
      const token = localStorage.getItem('token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch('/api/portfolio/messages', { headers });
      const data = await res.json();
      if (res.ok && data.success) {
        setInboxMessages(data.messages || []);
      }
    } catch {} finally {
      setLoadingInbox(false);
    }
  };

  useEffect(() => {
    loadInbox();
  }, []);

  const handleMarkRead = async (id) => {
    setInboxMessages(prev => prev.map(m => (m.id === id ? { ...m, is_read: true } : m)));
    try {
      const token = localStorage.getItem('token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      await fetch(`/api/portfolio/messages/${id}/read`, { method: 'PATCH', headers });
    } catch {}
  };

  const handleDeleteInboxMsg = async (id) => {
    setInboxMessages(prev => prev.filter(m => m.id !== id));
    try {
      const token = localStorage.getItem('token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      await fetch(`/api/portfolio/messages/${id}`, { method: 'DELETE', headers });
    } catch {}
  };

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
            setPublishedUrl(`${window.location.origin}/portfolio/${username}`);
          }
        })
        .catch(err => console.error('Error fetching public portfolio:', err));
    }
  }, [username]);

  const handleSelectTemplate = (tmpl) => {
    setSelectedTemplate(tmpl);
    setIsGenerated(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const handleProjectChange = (index, field, value) => {
    const updated = [...profile.projects];
    updated[index] = { ...updated[index], [field]: value };
    setProfile(prev => ({ ...prev, projects: updated }));
  };

  const handleAddProject = () => {
    setProfile(prev => ({
      ...prev,
      projects: [
        ...prev.projects,
        { title: 'New Showcase Project', description: 'Brief overview of problem and solution.', tech: 'React, Node.js', link: '' }
      ]
    }));
  };

  // 1-Click Sync from GitHub API
  const handleSyncGitHub = async (e) => {
    e.preventDefault();
    if (!githubUser.trim()) return;

    setSyncingGithub(true);
    try {
      const res = await fetch(`/api/portfolio/sync-github/${githubUser.trim()}`);
      const data = await res.json();
      if (res.ok && data.success) {
        const gh = data.data;
        setProfile(prev => ({
          ...prev,
          name: gh.name || prev.name,
          title: gh.title || prev.title,
          bio: gh.bio || prev.bio,
          avatar: gh.avatar || prev.avatar,
          github: gh.github || prev.github,
          skills: gh.skills || prev.skills,
          projects: gh.projects?.length > 0 ? gh.projects : prev.projects
        }));
        alert(`✅ Synced with GitHub @${githubUser}! Profile & top repositories imported.`);
      } else {
        alert(data.message || 'Failed to fetch GitHub profile. Check the username and try again.');
      }
    } catch (err) {
      console.error('GitHub Sync Error:', err);
      alert('Error connecting to GitHub sync service.');
    } finally {
      setSyncingGithub(false);
    }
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
          username: profile.name.toLowerCase().replace(/[^a-z0-9]/g, '') || 'portfolio',
          templateId: selectedTemplate.id,
          profileData: profile
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        const fullUrl = `${window.location.origin}${data.publicUrl}`;
        setPublishedUrl(fullUrl);
        alert(`✅ Portfolio successfully published! Shareable link generated: ${fullUrl}`);
      } else {
        alert(data.message || 'Failed to save portfolio.');
      }
    } catch (err) {
      alert('Could not connect to backend server.');
    } finally {
      setSaving(false);
    }
  };

  const handleRecruiterContact = async (e) => {
    e.preventDefault();
    if (!recruiterEmail || !contactMsg) return;

    setSendingMsg(true);
    try {
      const targetUser = username || profile.name.toLowerCase().replace(/[^a-z0-9]/g, '') || 'user';
      const res = await fetch(`/api/portfolio/contact/${targetUser}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recruiterName,
          recruiterEmail,
          message: contactMsg
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMsgSent(true);
        setRecruiterName('');
        setRecruiterEmail('');
        setContactMsg('');
        loadInbox();
      } else {
        alert(data.message || 'Failed to send message.');
      }
    } catch (err) {
      alert('Failed to send recruiter inquiry.');
    } finally {
      setSendingMsg(false);
    }
  };

  const copyLink = () => {
    if (!publishedUrl) return;
    navigator.clipboard.writeText(publishedUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div style={{ padding: '40px 5%', maxWidth: '1200px', margin: '0 auto', color: '#f8fafc' }}>
      {/* Banner - Deep Indigo & Neon Theme */}
      <div style={{
        background: 'linear-gradient(135deg, #181338 0%, #312e81 45%, #4338ca 85%, #6366f1 100%)',
        color: '#fff',
        padding: '50px 35px',
        borderRadius: '24px',
        textAlign: 'center',
        marginBottom: '40px',
        border: '1px solid rgba(99, 102, 241, 0.45)',
        boxShadow: '0 14px 40px rgba(24, 19, 56, 0.6), 0 0 30px rgba(99, 102, 241, 0.25)'
      }}>
        <div style={{
          display: 'inline-block',
          background: 'rgba(99, 102, 241, 0.2)',
          color: '#818cf8',
          border: '1px solid rgba(165, 180, 252, 0.45)',
          padding: '6px 20px',
          borderRadius: '30px',
          fontSize: '0.85rem',
          marginBottom: '14px',
          fontWeight: 700,
          boxShadow: '0 0 16px rgba(99, 102, 241, 0.3)'
        }}>
          ⚡ 1-Click GitHub Sync & Live Recruiter Inbox
        </div>
        <h1 style={{ fontSize: '2.6rem', marginBottom: '12px', fontWeight: 800 }}>Dynamic Developer Portfolio Builder</h1>
        <p style={{ fontSize: '1.1rem', color: '#e0e7ff', maxWidth: '750px', margin: '0 auto', lineHeight: '1.6' }}>
          Instantly generate, host, and publish a modern web portfolio with public sharing links and automatic GitHub repository imports.
        </p>
      </div>

      {/* GitHub 1-Click Sync Card */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(23, 40, 63, 0.9) 0%, rgba(11, 23, 43, 0.95) 100%)',
        color: '#fff',
        padding: '28px 32px',
        borderRadius: '18px',
        marginBottom: '40px',
        border: '1px solid rgba(55, 213, 255, 0.25)',
        boxShadow: '0 8px 30px rgba(0, 0, 0, 0.35), 0 0 20px rgba(56, 189, 248, 0.1)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '20px'
      }}>
        <div>
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#38bdf8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            ⚡ Instant Profile Auto-Fill
          </span>
          <h3 style={{ margin: '6px 0 8px 0', fontSize: '1.45rem', fontWeight: 700, color: '#ffffff' }}>Sync with Your Public GitHub Profile</h3>
          <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.92rem', maxWidth: '600px', lineHeight: '1.5' }}>
            Enter your GitHub username to automatically import your bio, avatar, top repositories, star counts, and tech stack in 1 click!
          </p>
        </div>
        <form onSubmit={handleSyncGitHub} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <input
            type="text"
            value={githubUser}
            onChange={(e) => setGithubUser(e.target.value)}
            placeholder="e.g. torvalds, sanjay"
            style={{
              padding: '12px 18px',
              borderRadius: '8px',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              background: '#09101f',
              color: '#ffffff',
              fontSize: '0.95rem',
              outline: 'none',
              width: '210px'
            }}
          />
          <button
            type="submit"
            disabled={syncingGithub}
            style={{
              background: 'linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)',
              color: '#fff',
              border: 'none',
              padding: '12px 24px',
              borderRadius: '8px',
              fontWeight: 700,
              fontSize: '0.95rem',
              cursor: 'pointer',
              boxShadow: '0 0 15px rgba(79, 70, 229, 0.4)'
            }}
          >
            {syncingGithub ? 'Syncing...' : '⚡ Import GitHub'}
          </button>
        </form>
      </div>

      {/* Template Selection Grid */}
      <h2 style={{ fontSize: '1.8rem', color: '#ffffff', marginBottom: '20px', fontWeight: 700 }}>
        1. Select Portfolio Style Theme
      </h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '25px', marginBottom: '45px' }}>
        {PORTFOLIO_TEMPLATES.map((tmpl) => {
          const isSelected = selectedTemplate.id === tmpl.id;
          return (
            <div
              key={tmpl.id}
              onClick={() => handleSelectTemplate(tmpl)}
              style={{
                background: '#131f37',
                borderRadius: '16px',
                overflow: 'hidden',
                border: isSelected ? `2px solid ${tmpl.accentColor}` : '1px solid rgba(255, 255, 255, 0.08)',
                boxShadow: isSelected ? `0 0 25px ${tmpl.accentColor}44, 0 10px 25px rgba(0,0,0,0.3)` : '0 4px 15px rgba(0,0,0,0.2)',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}
            >
              <div style={{ height: '180px', overflow: 'hidden', background: '#09101f', position: 'relative' }}>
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
                    boxShadow: '0 4px 10px rgba(0,0,0,0.4)'
                  }}>
                    ✓ Active Theme
                  </span>
                )}
              </div>
              <div style={{ padding: '22px' }}>
                <span style={{ color: tmpl.accentColor, fontWeight: 700, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
                  Theme Style
                </span>
                <h3 style={{ fontSize: '1.25rem', color: '#ffffff', margin: '4px 0 8px', fontWeight: 700 }}>{tmpl.name}</h3>
                <p style={{ color: '#94a3b8', fontSize: '0.88rem', lineHeight: '1.5', marginBottom: '16px' }}>{tmpl.desc}</p>
                <button
                  type="button"
                  onClick={() => handleSelectTemplate(tmpl)}
                  style={{
                    width: '100%',
                    background: isSelected ? tmpl.accentColor : 'rgba(255, 255, 255, 0.08)',
                    color: '#fff',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    padding: '10px',
                    borderRadius: '8px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  {isSelected ? '✓ Selected' : 'Choose This Theme'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Customizer Form */}
      <h2 style={{ fontSize: '1.8rem', color: '#ffffff', marginBottom: '20px', fontWeight: 700 }}>
        2. Customize Your Details
      </h2>

      <div className="dark-card" style={{ marginBottom: '50px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px', marginBottom: '20px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>Full Name</label>
            <input type="text" name="name" value={profile.name} onChange={handleChange} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>Headline / Title</label>
            <input type="text" name="title" value={profile.title} onChange={handleChange} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>Email</label>
            <input type="email" name="email" value={profile.email} onChange={handleChange} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px', marginBottom: '20px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>GitHub Profile URL</label>
            <input type="text" name="github" value={profile.github} onChange={handleChange} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>LinkedIn Profile URL</label>
            <input type="text" name="linkedin" value={profile.linkedin} onChange={handleChange} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>Avatar Image URL (Optional)</label>
            <input type="text" name="avatar" value={profile.avatar} onChange={handleChange} placeholder="https://..." />
          </div>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>Bio / Elevator Pitch</label>
          <textarea name="bio" rows="3" value={profile.bio} onChange={handleChange} style={{ resize: 'vertical' }}></textarea>
        </div>

        <div style={{ marginBottom: '25px' }}>
          <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>Technical Skills (Comma separated)</label>
          <input type="text" name="skills" value={profile.skills} onChange={handleChange} />
        </div>

        {/* Dynamic Project Cards */}
        <div style={{ marginBottom: '25px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <h4 style={{ margin: 0, color: '#ffffff', fontSize: '1.1rem', fontWeight: 700 }}>Showcase Projects ({profile.projects?.length || 0})</h4>
            <button
              type="button"
              onClick={handleAddProject}
              style={{ background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', border: '1px solid rgba(56, 189, 248, 0.35)', padding: '6px 16px', borderRadius: '8px', fontSize: '0.85rem', cursor: 'pointer', fontWeight: 600 }}
            >
              + Add Another Project
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
            {(profile.projects || []).map((proj, idx) => (
              <div key={idx} style={{ background: '#09101f', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                <input
                  type="text"
                  value={proj.title}
                  onChange={(e) => handleProjectChange(idx, 'title', e.target.value)}
                  placeholder="Project Title"
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', fontWeight: 600, marginBottom: '8px' }}
                />
                <textarea
                  rows="2"
                  value={proj.description}
                  onChange={(e) => handleProjectChange(idx, 'description', e.target.value)}
                  placeholder="Project description / outcome"
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', fontSize: '0.88rem', marginBottom: '8px', resize: 'vertical' }}
                ></textarea>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    value={proj.tech}
                    onChange={(e) => handleProjectChange(idx, 'tech', e.target.value)}
                    placeholder="Tech Stack (e.g. React, Node.js)"
                    style={{ flex: 1, padding: '8px', borderRadius: '6px', fontSize: '0.82rem' }}
                  />
                  <input
                    type="text"
                    value={proj.link || ''}
                    onChange={(e) => handleProjectChange(idx, 'link', e.target.value)}
                    placeholder="Project URL"
                    style={{ flex: 1, padding: '8px', borderRadius: '6px', fontSize: '0.82rem' }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            onClick={() => {
              setIsGenerated(true);
              previewRef.current?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="btn"
            style={{ background: selectedTemplate.accentColor, boxShadow: `0 0 20px ${selectedTemplate.accentColor}55` }}
          >
            🚀 View Live Preview
          </button>
          <button
            onClick={handleSavePortfolio}
            disabled={saving}
            className="btn"
            style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)', boxShadow: '0 4px 15px rgba(79, 70, 229, 0.4)' }}
          >
            {saving ? 'Publishing...' : '💾 Publish to Cloud & Generate Link'}
          </button>
        </div>

        {/* Published Link Notification */}
        {publishedUrl && (
          <div style={{
            marginTop: '25px',
            background: 'rgba(16, 185, 129, 0.15)',
            border: '1px solid rgba(16, 185, 129, 0.4)',
            padding: '18px 22px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '15px'
          }}>
            <div>
              <strong style={{ color: '#34d399', fontSize: '0.9rem' }}>🎉 Your portfolio is LIVE and public:</strong>
              <div style={{ fontSize: '1.05rem', color: '#ffffff', fontWeight: 600, wordBreak: 'break-all', marginTop: '4px' }}>
                {publishedUrl}
              </div>
            </div>
            <button
              type="button"
              onClick={copyLink}
              style={{
                background: copiedLink ? '#059669' : '#10b981',
                color: '#fff',
                border: 'none',
                padding: '10px 20px',
                borderRadius: '8px',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 0 15px rgba(16, 185, 129, 0.4)'
              }}
            >
              {copiedLink ? '✓ Copied!' : '📋 Copy Link'}
            </button>
          </div>
        )}
      </div>

      {/* Generated Live Portfolio Preview Section */}
      <div ref={previewRef} style={{ scrollMarginTop: '100px' }}>
        <h2 style={{ fontSize: '1.8rem', color: '#ffffff', marginBottom: '20px', fontWeight: 700 }}>
          3. Live Portfolio Rendering
        </h2>

        <div style={{
          background: selectedTemplate.bg,
          color: selectedTemplate.textColor,
          borderRadius: '24px',
          padding: '50px 8%',
          boxShadow: '0 20px 45px rgba(0,0,0,0.2)',
          border: `2px solid ${selectedTemplate.accentColor}`,
          transition: 'all 0.4s ease'
        }}>
          {/* Header section with optional avatar */}
          <div style={{ textAlign: 'center', marginBottom: '50px' }}>
            {profile.avatar && (
              <img
                src={profile.avatar}
                alt={profile.name}
                style={{ width: '110px', height: '110px', borderRadius: '50%', border: `3px solid ${selectedTemplate.accentColor}`, objectFit: 'cover', marginBottom: '15px' }}
              />
            )}
            <div>
              <span style={{
                background: `${selectedTemplate.accentColor}25`,
                color: selectedTemplate.accentColor,
                padding: '5px 15px',
                borderRadius: '20px',
                fontWeight: 700,
                fontSize: '0.8rem',
                letterSpacing: '1px',
                textTransform: 'uppercase'
              }}>
                {selectedTemplate.name}
              </span>
            </div>
            <h1 style={{ fontSize: '3rem', fontWeight: 800, margin: '15px 0 10px', color: selectedTemplate.textColor }}>
              {profile.name}
            </h1>
            <h3 style={{ fontSize: '1.35rem', color: selectedTemplate.accentColor, fontWeight: 600, marginBottom: '20px' }}>
              {profile.title}
            </h3>
            <p style={{ maxWidth: '720px', margin: '0 auto 25px', fontSize: '1.1rem', lineHeight: '1.7', opacity: 0.9 }}>
              {profile.bio}
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', fontSize: '0.95rem', opacity: 0.85, flexWrap: 'wrap' }}>
              <span><i className="fas fa-envelope"></i> {profile.email}</span>
              {profile.location && <span><i className="fas fa-map-marker-alt"></i> {profile.location}</span>}
              {profile.github && <a href={profile.github} target="_blank" rel="noreferrer" style={{ color: selectedTemplate.accentColor, textDecoration: 'none' }}><i className="fab fa-github"></i> GitHub</a>}
              {profile.linkedin && <a href={profile.linkedin} target="_blank" rel="noreferrer" style={{ color: selectedTemplate.accentColor, textDecoration: 'none' }}><i className="fab fa-linkedin"></i> LinkedIn</a>}
            </div>
          </div>

          {/* Skills Section */}
          <div style={{ marginBottom: '50px' }}>
            <h2 style={{
              fontSize: '1.5rem',
              color: selectedTemplate.accentColor,
              borderBottom: `2px solid ${selectedTemplate.accentColor}55`,
              paddingBottom: '8px',
              marginBottom: '20px',
              fontWeight: 700
            }}>
              Technical Proficiencies
            </h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              {profile.skills.split(',').map((skill, i) => (
                <span
                  key={i}
                  style={{
                    background: `${selectedTemplate.accentColor}20`,
                    color: selectedTemplate.textColor,
                    border: `1px solid ${selectedTemplate.accentColor}50`,
                    padding: '8px 18px',
                    borderRadius: '8px',
                    fontWeight: 600,
                    fontSize: '0.9rem'
                  }}
                >
                  {skill.trim()}
                </span>
              ))}
            </div>
          </div>

          {/* Featured Projects Section */}
          <div style={{ marginBottom: '50px' }}>
            <h2 style={{
              fontSize: '1.5rem',
              color: selectedTemplate.accentColor,
              borderBottom: `2px solid ${selectedTemplate.accentColor}55`,
              paddingBottom: '8px',
              marginBottom: '25px',
              fontWeight: 700
            }}>
              Key Engineering Projects
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '25px' }}>
              {(profile.projects || []).map((proj, idx) => (
                <div key={idx} style={{
                  background: selectedTemplate.cardBg,
                  padding: '25px',
                  borderRadius: '14px',
                  border: '1px solid rgba(255,255,255,0.08)',
                  boxShadow: '0 6px 18px rgba(0,0,0,0.1)'
                }}>
                  <h3 style={{ fontSize: '1.25rem', marginBottom: '10px', color: selectedTemplate.textColor }}>{proj.title}</h3>
                  <p style={{ fontSize: '0.92rem', lineHeight: '1.6', opacity: 0.85, marginBottom: '15px' }}>{proj.description}</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                    <span style={{ fontSize: '0.8rem', background: `${selectedTemplate.accentColor}25`, color: selectedTemplate.accentColor, padding: '3px 10px', borderRadius: '12px', fontWeight: 600 }}>
                      {proj.tech}
                    </span>
                    {proj.link && (
                      <a href={proj.link} target="_blank" rel="noreferrer" style={{ color: selectedTemplate.accentColor, fontWeight: 600, fontSize: '0.85rem', textDecoration: 'none' }}>
                        View Repo / Demo →
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recruiter Contact Form */}
          <div style={{
            background: selectedTemplate.cardBg,
            borderRadius: '16px',
            padding: '35px',
            border: '1px solid rgba(255,255,255,0.08)'
          }}>
            <h3 style={{ fontSize: '1.35rem', color: selectedTemplate.textColor, margin: '0 0 10px 0' }}>
              📬 Get in Touch / Recruiter Inquiry
            </h3>
            <p style={{ color: selectedTemplate.textColor, opacity: 0.8, fontSize: '0.92rem', marginBottom: '20px' }}>
              Interested in collaborating or discussing an open position? Send a direct message below.
            </p>

            {msgSent ? (
              <div style={{ background: '#dcfce7', color: '#15803d', padding: '16px', borderRadius: '8px', fontWeight: 600 }}>
                ✓ Message dispatched! Thank you for reaching out to {profile.name}.
              </div>
            ) : (
              <form onSubmit={handleRecruiterContact}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '15px', marginBottom: '15px' }}>
                  <input
                    type="text"
                    value={recruiterName}
                    onChange={(e) => setRecruiterName(e.target.value)}
                    placeholder="Your Name / Company"
                    style={{ padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
                    required
                  />
                  <input
                    type="email"
                    value={recruiterEmail}
                    onChange={(e) => setRecruiterEmail(e.target.value)}
                    placeholder="Your Work Email"
                    style={{ padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
                    required
                  />
                </div>
                <textarea
                  rows="3"
                  value={contactMsg}
                  onChange={(e) => setContactMsg(e.target.value)}
                  placeholder="Tell me about the role, project, or opportunity..."
                  style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem', marginBottom: '15px', resize: 'vertical' }}
                  required
                ></textarea>
                <button
                  type="submit"
                  disabled={sendingMsg}
                  style={{
                    background: selectedTemplate.accentColor,
                    color: '#fff',
                    border: 'none',
                    padding: '12px 28px',
                    borderRadius: '8px',
                    fontWeight: 700,
                    fontSize: '0.95rem',
                    cursor: 'pointer'
                  }}
                >
                  {sendingMsg ? 'Sending...' : '🚀 Send Message to Candidate'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
      {/* Live Recruiter Inbox Panel */}
      <div className="dark-card" style={{ marginTop: '40px', borderTop: '4px solid #6366f1' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
          <div>
            <h3 style={{ fontSize: '1.45rem', color: '#ffffff', margin: 0, fontWeight: 800 }}>
              📬 Live Recruiter Inbox
              {inboxMessages.filter(m => !m.is_read).length > 0 && (
                <span style={{
                  marginLeft: '12px',
                  background: '#ef4444',
                  color: '#fff',
                  fontSize: '0.78rem',
                  padding: '3px 10px',
                  borderRadius: '20px',
                  verticalAlign: 'middle'
                }}>
                  {inboxMessages.filter(m => !m.is_read).length} New
                </span>
              )}
            </h3>
            <p style={{ color: '#94a3b8', fontSize: '0.9rem', margin: '5px 0 0' }}>
              Messages submitted through your public portfolio contact form appear here in real time.
            </p>
          </div>
          <button
            type="button"
            onClick={loadInbox}
            className="btn btn-secondary"
            style={{ padding: '8px 18px', fontSize: '0.88rem' }}
          >
            {loadingInbox ? 'Refreshing...' : '🔄 Refresh Inbox'}
          </button>
        </div>

        {inboxMessages.length === 0 ? (
          <div style={{ background: '#0B172B', padding: '26px', borderRadius: '12px', textAlign: 'center', color: '#94a3b8', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
            No recruiter inquiries yet. Test the contact form above to see a live message arrive here!
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {inboxMessages.map(msg => (
              <div key={msg.id} style={{
                background: '#0B172B',
                padding: '18px 20px',
                borderRadius: '12px',
                border: msg.is_read ? '1px solid rgba(82, 106, 137, 0.25)' : '1px solid rgba(99, 102, 241, 0.55)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                flexWrap: 'wrap',
                gap: '14px'
              }}>
                <div style={{ flex: '1 1 320px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '6px' }}>
                    <strong style={{ color: '#ffffff', fontSize: '1rem' }}>{msg.recruiter_name || 'Recruiter'}</strong>
                    <span style={{ color: '#818cf8', fontSize: '0.88rem' }}>({msg.recruiter_email})</span>
                    {!msg.is_read && (
                      <span style={{ background: 'rgba(99, 102, 241, 0.2)', color: '#a5b4fc', padding: '2px 8px', borderRadius: '10px', fontSize: '0.72rem', fontWeight: 700 }}>
                        UNREAD
                      </span>
                    )}
                  </div>
                  <p style={{ margin: 0, color: '#cbd5e1', fontSize: '0.94rem', lineHeight: '1.6' }}>{msg.message}</p>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  {!msg.is_read && (
                    <button
                      type="button"
                      onClick={() => handleMarkRead(msg.id)}
                      style={{
                        background: 'rgba(16, 185, 129, 0.18)',
                        color: '#34d399',
                        border: '1px solid rgba(16, 185, 129, 0.35)',
                        padding: '6px 12px',
                        borderRadius: '8px',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      ✓ Mark Read
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteInboxMsg(msg.id)}
                    style={{
                      background: 'rgba(239, 68, 68, 0.15)',
                      color: '#f87171',
                      border: '1px solid rgba(239, 68, 68, 0.3)',
                      padding: '6px 12px',
                      borderRadius: '8px',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PortfolioInterface;
