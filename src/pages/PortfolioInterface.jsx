import React, { useState, useRef, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  Briefcase,
  Github,
  Check,
  Plus,
  Eye,
  Save,
  Copy,
  Inbox,
  RefreshCw,
  Trash2,
  Mail,
  Send
} from 'lucide-react';

const PORTFOLIO_TEMPLATES = [
  {
    id: 'modern',
    name: 'Modern Charcoal Minimalist',
    img: '/PORTFOLIO PAGE1.jpg',
    desc: 'Sleek dark charcoal portfolio template for full stack developers with clean typography and grid sections.',
    accentColor: '#10b981',
    bg: '#111214',
    cardBg: '#18191D',
    textColor: '#fafafa'
  },
  {
    id: 'creative',
    name: 'Graphite Editorial Grid',
    img: '/Portfolio-img-3.jpg',
    desc: 'High-contrast graphite layout with emerald borders and structured interactive project cards.',
    accentColor: '#059669',
    bg: '#18181b',
    cardBg: '#27272a',
    textColor: '#fafafa'
  },
  {
    id: 'executive',
    name: 'Clean Executive Suite',
    img: '/atsbg.jpg',
    desc: 'Professional corporate portfolio layout featuring clean light contrast, tech badges, and contact details.',
    accentColor: '#059669',
    bg: '#fafafa',
    cardBg: '#ffffff',
    textColor: '#18181b'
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
    <div style={{ padding: '40px 5%', maxWidth: '1200px', margin: '0 auto', color: '#FAFAFA' }}>
      {/* Unified Professional Header */}
      <div className="pro-banner">
        <div className="pro-badge">
          <Briefcase size={15} />
          <span>GitHub Sync & Live Recruiter Inbox</span>
        </div>
        <h1 style={{ fontSize: '2.45rem', marginBottom: '12px', fontWeight: 800 }}>Developer Portfolio Builder</h1>
        <p style={{ fontSize: '1.05rem', color: '#D4D4D8', maxWidth: '720px', margin: '0 auto', lineHeight: '1.65' }}>
          Generate, host, and publish a clean developer portfolio with shareable public links and automatic GitHub repository imports.
        </p>
      </div>

      {/* GitHub 1-Click Sync Card */}
      <div className="dark-card" style={{
        marginBottom: '36px',
        padding: '28px 32px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '20px'
      }}>
        <div>
          <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#10B981', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <Github size={14} /> Instant Profile Auto-Fill
          </span>
          <h3 style={{ margin: '6px 0 8px 0', fontSize: '1.35rem', fontWeight: 700, color: '#FAFAFA' }}>Sync with Your Public GitHub Profile</h3>
          <p style={{ margin: 0, color: '#A1A1AA', fontSize: '0.92rem', maxWidth: '580px', lineHeight: '1.5' }}>
            Enter your GitHub username to import your bio, avatar, top repositories, and tech stack automatically.
          </p>
        </div>
        <form onSubmit={handleSyncGitHub} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            type="text"
            value={githubUser}
            onChange={(e) => setGithubUser(e.target.value)}
            placeholder="GitHub username"
            style={{ width: '210px' }}
          />
          <button
            type="submit"
            disabled={syncingGithub}
            className="btn"
            style={{ height: '48px' }}
          >
            <Github size={16} />
            <span>{syncingGithub ? 'Syncing...' : 'Import GitHub'}</span>
          </button>
        </form>
      </div>

      {/* Template Selection Grid */}
      <h2 style={{ fontSize: '1.8rem', color: '#FAFAFA', marginBottom: '20px', fontWeight: 700 }}>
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
                background: '#18191D',
                borderRadius: '16px',
                overflow: 'hidden',
                border: isSelected ? `2px solid ${tmpl.accentColor}` : '1px solid rgba(255, 255, 255, 0.08)',
                boxShadow: isSelected ? '0 0 22px rgba(16, 185, 129, 0.22), 0 10px 25px rgba(0,0,0,0.3)' : '0 4px 15px rgba(0,0,0,0.2)',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}
            >
              <div style={{ height: '180px', overflow: 'hidden', background: '#111214', position: 'relative' }}>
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
                    Active Theme
                  </span>
                )}
              </div>
              <div style={{ padding: '22px' }}>
                <span style={{ color: tmpl.accentColor, fontWeight: 700, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
                  Theme Style
                </span>
                <h3 style={{ fontSize: '1.25rem', color: '#FAFAFA', margin: '4px 0 8px', fontWeight: 700 }}>{tmpl.name}</h3>
                <p style={{ color: '#A1A1AA', fontSize: '0.88rem', lineHeight: '1.5', marginBottom: '16px' }}>{tmpl.desc}</p>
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
                  {isSelected ? 'Selected' : 'Choose This Theme'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Customizer Form */}
      <h2 style={{ fontSize: '1.8rem', color: '#FAFAFA', marginBottom: '20px', fontWeight: 700 }}>
        2. Customize Your Details
      </h2>

      <div className="dark-card" style={{ marginBottom: '50px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px', marginBottom: '20px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#D4D4D8', marginBottom: '6px' }}>Full Name</label>
            <input type="text" name="name" value={profile.name} onChange={handleChange} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#D4D4D8', marginBottom: '6px' }}>Headline / Title</label>
            <input type="text" name="title" value={profile.title} onChange={handleChange} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#D4D4D8', marginBottom: '6px' }}>Email</label>
            <input type="email" name="email" value={profile.email} onChange={handleChange} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px', marginBottom: '20px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#D4D4D8', marginBottom: '6px' }}>GitHub Profile URL</label>
            <input type="text" name="github" value={profile.github} onChange={handleChange} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#D4D4D8', marginBottom: '6px' }}>LinkedIn Profile URL</label>
            <input type="text" name="linkedin" value={profile.linkedin} onChange={handleChange} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#D4D4D8', marginBottom: '6px' }}>Avatar Image URL (Optional)</label>
            <input type="text" name="avatar" value={profile.avatar} onChange={handleChange} placeholder="https://..." />
          </div>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#D4D4D8', marginBottom: '6px' }}>Bio / Elevator Pitch</label>
          <textarea name="bio" rows="3" value={profile.bio} onChange={handleChange} style={{ resize: 'vertical' }}></textarea>
        </div>

        <div style={{ marginBottom: '25px' }}>
          <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#D4D4D8', marginBottom: '6px' }}>Technical Skills (Comma separated)</label>
          <input type="text" name="skills" value={profile.skills} onChange={handleChange} />
        </div>

        {/* Dynamic Project Cards */}
        <div style={{ marginBottom: '25px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <h4 style={{ margin: 0, color: '#FAFAFA', fontSize: '1.1rem', fontWeight: 700 }}>Showcase Projects ({profile.projects?.length || 0})</h4>
            <button
              type="button"
              onClick={handleAddProject}
              style={{ background: 'rgba(16, 185, 129, 0.14)', color: '#10B981', border: '1px solid rgba(16, 185, 129, 0.35)', padding: '6px 16px', borderRadius: '8px', fontSize: '0.85rem', cursor: 'pointer', fontWeight: 600 }}
            >
              + Add Another Project
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
            {(profile.projects || []).map((proj, idx) => (
              <div key={idx} style={{ background: '#111214', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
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
        <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            onClick={() => {
              setIsGenerated(true);
              previewRef.current?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="btn btn-secondary"
          >
            <Eye size={16} />
            <span>View Live Preview</span>
          </button>
          <button
            onClick={handleSavePortfolio}
            disabled={saving}
            className="btn"
          >
            <Save size={16} />
            <span>{saving ? 'Publishing...' : 'Publish to Profile & Generate Link'}</span>
          </button>
        </div>

        {/* Published Link Notification */}
        {publishedUrl && (
          <div style={{
            marginTop: '22px',
            background: '#111214',
            border: '1px solid rgba(16, 185, 129, 0.35)',
            padding: '16px 20px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '14px'
          }}>
            <div>
              <strong style={{ color: '#10B981', fontSize: '0.88rem' }}>Public Portfolio URL:</strong>
              <div style={{ fontSize: '1rem', color: '#FAFAFA', fontWeight: 600, wordBreak: 'break-all', marginTop: '4px' }}>
                {publishedUrl}
              </div>
            </div>
            <button
              type="button"
              onClick={copyLink}
              className="btn"
              style={{ padding: '9px 18px', fontSize: '0.88rem' }}
            >
              {copiedLink ? <Check size={15} /> : <Copy size={15} />}
              <span>{copiedLink ? 'Copied' : 'Copy Link'}</span>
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
            <h3 style={{ fontSize: '1.35rem', color: selectedTemplate.textColor, margin: '0 0 10px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Mail size={19} color={selectedTemplate.accentColor} />
              <span>Recruiter Inquiry</span>
            </h3>
            <p style={{ color: selectedTemplate.textColor, opacity: 0.8, fontSize: '0.92rem', marginBottom: '20px' }}>
              Interested in collaborating or discussing an open position? Send a direct message below.
            </p>

            {msgSent ? (
              <div style={{ background: 'rgba(5, 150, 105, 0.16)', color: '#10B981', border: '1px solid rgba(16, 185, 129, 0.35)', padding: '16px', borderRadius: '8px', fontWeight: 600 }}>
                Message delivered to {profile.name}'s Live Recruiter Inbox.
              </div>
            ) : (
              <form onSubmit={handleRecruiterContact}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '15px', marginBottom: '15px' }}>
                  <input
                    type="text"
                    value={recruiterName}
                    onChange={(e) => setRecruiterName(e.target.value)}
                    placeholder="Your Name / Company"
                    required
                  />
                  <input
                    type="email"
                    value={recruiterEmail}
                    onChange={(e) => setRecruiterEmail(e.target.value)}
                    placeholder="Your Work Email"
                    required
                  />
                </div>
                <textarea
                  rows="3"
                  value={contactMsg}
                  onChange={(e) => setContactMsg(e.target.value)}
                  placeholder="Tell me about the role, project, or opportunity..."
                  style={{ marginBottom: '15px' }}
                  required
                ></textarea>
                <button
                  type="submit"
                  disabled={sendingMsg}
                  className="btn"
                >
                  <Send size={15} />
                  <span>{sendingMsg ? 'Sending...' : 'Send Message'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
      {/* Live Recruiter Inbox Panel */}
      <div className="dark-card" style={{ marginTop: '36px', borderTop: '3px solid #059669' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
          <div>
            <h3 style={{ fontSize: '1.35rem', color: '#FAFAFA', margin: 0, fontWeight: 700, display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Inbox size={20} color="#10B981" />
              <span>Live Recruiter Inbox</span>
              {inboxMessages.filter(m => !m.is_read).length > 0 && (
                <span style={{
                  background: '#059669',
                  color: '#FFFFFF',
                  fontSize: '0.76rem',
                  padding: '3px 10px',
                  borderRadius: '12px'
                }}>
                  {inboxMessages.filter(m => !m.is_read).length} New
                </span>
              )}
            </h3>
            <p style={{ color: '#A1A1AA', fontSize: '0.9rem', margin: '5px 0 0' }}>
              Messages submitted through your public portfolio contact form appear here.
            </p>
          </div>
          <button
            type="button"
            onClick={loadInbox}
            className="btn btn-secondary"
            style={{ padding: '8px 16px', fontSize: '0.86rem' }}
          >
            <RefreshCw size={14} />
            <span>{loadingInbox ? 'Refreshing...' : 'Refresh Inbox'}</span>
          </button>
        </div>

        {inboxMessages.length === 0 ? (
          <div style={{ background: '#111214', padding: '24px', borderRadius: '12px', textAlign: 'center', color: '#A1A1AA', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
            No recruiter inquiries yet. Submit a test inquiry in the preview form above to see it arrive here.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {inboxMessages.map(msg => (
              <div key={msg.id} style={{
                background: '#111214',
                padding: '18px 20px',
                borderRadius: '12px',
                border: msg.is_read ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(16, 185, 129, 0.45)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                flexWrap: 'wrap',
                gap: '14px'
              }}>
                <div style={{ flex: '1 1 320px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '6px' }}>
                    <strong style={{ color: '#FAFAFA', fontSize: '0.98rem' }}>{msg.recruiter_name || 'Recruiter'}</strong>
                    <span style={{ color: '#10B981', fontSize: '0.86rem' }}>({msg.recruiter_email})</span>
                    {!msg.is_read && (
                      <span style={{ background: 'rgba(5, 150, 105, 0.2)', color: '#10B981', padding: '2px 8px', borderRadius: '8px', fontSize: '0.72rem', fontWeight: 700 }}>
                        UNREAD
                      </span>
                    )}
                  </div>
                  <p style={{ margin: 0, color: '#D4D4D8', fontSize: '0.94rem', lineHeight: '1.6' }}>{msg.message}</p>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  {!msg.is_read && (
                    <button
                      type="button"
                      onClick={() => handleMarkRead(msg.id)}
                      className="btn btn-secondary"
                      style={{ padding: '6px 12px', fontSize: '0.82rem' }}
                    >
                      <Check size={14} /> Mark Read
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteInboxMsg(msg.id)}
                    className="btn btn-secondary"
                    style={{ padding: '6px 10px', fontSize: '0.82rem' }}
                    title="Delete message"
                  >
                    <Trash2 size={14} />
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
