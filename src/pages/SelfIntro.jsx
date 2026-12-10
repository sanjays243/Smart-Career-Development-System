import React, { useState, useEffect } from 'react';
import { Volume2, Square, Bookmark, Briefcase, GraduationCap, Zap, FolderOpen } from 'lucide-react';

const SelfIntro = () => {
  const [templateStyle, setTemplateStyle] = useState('standard');
  const [formData, setFormData] = useState({
    name: 'Sanjay',
    role: 'Full Stack Developer',
    experienceYears: '2',
    skills: 'React, Node.js, Express, MySQL, REST APIs',
    highlight: 'building scalable web applications and optimizing database queries'
  });

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [savedPitches, setSavedPitches] = useState([]);
  const [customScript, setCustomScript] = useState(null);

  const buildPitch = () => {
    if (customScript !== null) return customScript;
    if (templateStyle === 'fresher') {
      return `Hello! My name is ${formData.name}. As an aspiring ${formData.role}, I have dedicated my efforts to mastering ${formData.skills}. A key milestone in my journey was ${formData.highlight}. I am passionate about writing clean, maintainable code and excited to contribute value to a high-performing engineering team.`;
    }
    if (templateStyle === 'elevator-30s') {
      return `Hi! I'm ${formData.name}, a ${formData.role} specializing in ${formData.skills}. I excel at ${formData.highlight}. I'm always looking to connect with teams solving impactful, high-scale engineering challenges.`;
    }
    return `Hello! My name is ${formData.name}. I am a passionate ${formData.role} with ${formData.experienceYears} years of experience in the tech industry. 

My core expertise includes ${formData.skills}. I specialize in ${formData.highlight}. 

I am excited to bring my technical skills, problem-solving mindset, and dedication to high-quality code to a forward-thinking team. Thank you for this opportunity!`;
  };

  const generatedPitch = buildPitch();
  const [saving, setSaving] = useState(false);

  const loadSavedPitches = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch('/api/self-intro/saved', { headers });
      const data = await res.json();
      if (res.ok && data.success) {
        setSavedPitches(data.pitches || []);
      }
    } catch {}
  };

  useEffect(() => {
    loadSavedPitches();
  }, []);

  const handleSavePitch = async () => {
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch('/api/self-intro/save', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          title: `${formData.name}'s Pitch`,
          roleTitle: formData.role,
          script: generatedPitch
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        alert('✅ Self-introduction pitch saved successfully!');
        loadSavedPitches();
      } else {
        alert(data.message || 'Failed to save pitch.');
      }
    } catch (err) {
      alert('Could not connect to backend server.');
    } finally {
      setSaving(false);
    }
  };

  const handleSpeak = () => {
    if (!('speechSynthesis' in window)) {
      alert('Speech synthesis is not supported in this browser.');
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    setTimeout(() => {
      window.speechSynthesis.resume();
      const utterance = new SpeechSynthesisUtterance(generatedPitch);
      utterance.rate = 0.95;
      utterance.pitch = 1.0;

      const voices = window.speechSynthesis.getVoices();
      if (voices && voices.length > 0) {
        const preferred = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('David') || v.name.includes('Samantha'))) || voices[0];
        if (preferred) utterance.voice = preferred;
      }

      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = (e) => {
        console.warn('Speech error:', e);
        setIsSpeaking(false);
      };

      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    }, 50);
  };

  return (
    <div style={{ padding: '40px 5%', maxWidth: '1100px', margin: '0 auto', color: '#F8FAFC' }}>
      {/* Unified Professional Header */}
      <div className="pro-banner">
        <div className="pro-badge">
          <Volume2 size={15} />
          <span>Audio Pitch & 60-Second Interview Opener</span>
        </div>
        <h1 style={{ fontSize: '2.45rem', marginBottom: '12px', fontWeight: 800 }}>Elevator Pitch & Self Introduction</h1>
        <p style={{ fontSize: '1.05rem', color: '#CBD5E1', maxWidth: '720px', margin: '0 auto', lineHeight: '1.65' }}>
          Craft a structured 60-second self-introduction for interviews, networking, and hiring events with instant audio playback.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '28px' }}>
        {/* Form Inputs */}
        <div className="dark-card" style={{ borderTop: '3px solid #2563EB' }}>
          <h2 style={{ fontSize: '1.35rem', color: '#F8FAFC', marginBottom: '18px', fontWeight: 700, borderBottom: '1px solid rgba(148, 163, 184, 0.18)', paddingBottom: '10px' }}>
            Customize Your Intro Details
          </h2>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '18px' }}>
            {[
              { id: 'standard', label: 'Standard (60s)', Icon: Briefcase },
              { id: 'fresher', label: 'New Graduate', Icon: GraduationCap },
              { id: 'elevator-30s', label: 'Quick 30s Pitch', Icon: Zap }
            ].map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => { setCustomScript(null); setTemplateStyle(id); }}
                style={{
                  padding: '8px 14px',
                  borderRadius: '10px',
                  border: templateStyle === id && customScript === null ? '1px solid #38BDF8' : '1px solid rgba(148, 163, 184, 0.2)',
                  background: templateStyle === id && customScript === null ? 'rgba(37, 99, 235, 0.22)' : '#0B172B',
                  color: templateStyle === id && customScript === null ? '#38BDF8' : '#CBD5E1',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <Icon size={14} />
                <span>{label}</span>
              </button>
            ))}
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>Your Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => { setCustomScript(null); setFormData({ ...formData, name: e.target.value }); }}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>Target Role / Designation</label>
            <input
              type="text"
              value={formData.role}
              onChange={(e) => { setCustomScript(null); setFormData({ ...formData, role: e.target.value }); }}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>Years of Experience</label>
            <input
              type="text"
              value={formData.experienceYears}
              onChange={(e) => { setCustomScript(null); setFormData({ ...formData, experienceYears: e.target.value }); }}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>Key Technical Skills</label>
            <input
              type="text"
              value={formData.skills}
              onChange={(e) => { setCustomScript(null); setFormData({ ...formData, skills: e.target.value }); }}
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>Main Achievement / Specialization</label>
            <input
              type="text"
              value={formData.highlight}
              onChange={(e) => { setCustomScript(null); setFormData({ ...formData, highlight: e.target.value }); }}
            />
          </div>
        </div>

        {/* Generated Pitch & Audio Player */}
        <div className="dark-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderTop: '3px solid #38BDF8' }}>
          <div>
            <h2 style={{ fontSize: '1.35rem', color: '#F8FAFC', marginBottom: '16px', fontWeight: 700, borderBottom: '1px solid rgba(148, 163, 184, 0.18)', paddingBottom: '10px' }}>
              Generated Script Preview
            </h2>
            <div style={{
              background: '#0B172B',
              borderLeft: '4px solid #2563EB',
              padding: '22px',
              borderRadius: '12px',
              fontSize: '1.02rem',
              lineHeight: '1.75',
              color: '#E2E8F0',
              whiteSpace: 'pre-wrap',
              border: '1px solid rgba(148, 163, 184, 0.18)',
              borderLeftWidth: '4px'
            }}>
              {generatedPitch}
            </div>
          </div>

          <div style={{ marginTop: '24px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button
              onClick={handleSpeak}
              className="btn"
              style={{
                flex: 1,
                background: isSpeaking ? '#DC2626' : undefined,
                padding: '13px',
                minWidth: '170px'
              }}
            >
              {isSpeaking ? <Square size={16} /> : <Volume2 size={16} />}
              <span>{isSpeaking ? 'Stop Audio Pitch' : 'Listen to Audio Pitch'}</span>
            </button>
            <button
              onClick={handleSavePitch}
              disabled={saving}
              className="btn btn-secondary"
              style={{
                flex: 1,
                padding: '13px',
                minWidth: '170px'
              }}
            >
              <Bookmark size={16} />
              <span>{saving ? 'Saving...' : 'Save to Profile'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Saved Pitches Library */}
      {savedPitches.length > 0 && (
        <div className="dark-card" style={{ marginTop: '30px', borderTop: '3px solid #2563EB' }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: '1.2rem', color: '#F8FAFC', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FolderOpen size={18} color="#38BDF8" />
            <span>Saved Introduction Scripts ({savedPitches.length})</span>
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px' }}>
            {savedPitches.map(p => (
              <div
                key={p.id}
                onClick={() => setCustomScript(p.script)}
                style={{
                  background: '#0B172B',
                  padding: '16px',
                  borderRadius: '12px',
                  border: '1px solid rgba(148, 163, 184, 0.2)',
                  cursor: 'pointer'
                }}
              >
                <div style={{ fontWeight: 700, color: '#F8FAFC', fontSize: '0.95rem' }}>{p.title}</div>
                <div style={{ fontSize: '0.8rem', color: '#38BDF8', marginBottom: '8px' }}>{p.role_title}</div>
                <p style={{ margin: 0, fontSize: '0.84rem', color: '#94A3B8', lineHeight: '1.5' }}>
                  {(p.script || '').slice(0, 110)}...
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SelfIntro;
