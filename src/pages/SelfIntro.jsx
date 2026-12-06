import React, { useState, useEffect } from 'react';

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
    <div style={{ padding: '40px 5%', maxWidth: '1100px', margin: '0 auto', color: '#f8fafc' }}>
      {/* Header Banner - Sunset Amber matching Image 3 */}
      <div style={{
        background: 'linear-gradient(135deg, #7c2d12 0%, #c2410c 40%, #ea580c 80%, #f59e0b 100%)',
        color: '#fff',
        padding: '50px 35px',
        borderRadius: '24px',
        textAlign: 'center',
        marginBottom: '40px',
        border: '1px solid rgba(245, 158, 11, 0.5)',
        boxShadow: '0 14px 40px rgba(124, 45, 18, 0.6), 0 0 30px rgba(245, 158, 11, 0.35)'
      }}>
        <div style={{
          display: 'inline-block',
          background: 'rgba(245, 158, 11, 0.25)',
          color: '#fbbf24',
          padding: '6px 20px',
          borderRadius: '30px',
          fontSize: '0.85rem',
          marginBottom: '15px',
          fontWeight: 700,
          border: '1px solid rgba(251, 191, 36, 0.5)',
          boxShadow: '0 0 16px rgba(245, 158, 11, 0.3)'
        }}>
          ⚡ Audio Pitch & 60-Second Interview Opener
        </div>
        <h1 style={{ fontSize: '2.6rem', marginBottom: '12px', fontWeight: 800 }}>Elevator Pitch & Self Introduction Generator</h1>
        <p style={{ fontSize: '1.1rem', color: '#fef3c7', maxWidth: '720px', margin: '0 auto', lineHeight: '1.6' }}>
          Craft a powerful 60-second self-introduction for interviews, networking, and hiring events.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '30px' }}>
        {/* Form Inputs */}
        <div className="dark-card" style={{ borderTop: '4px solid #f59e0b' }}>
          <h2 style={{ fontSize: '1.4rem', color: '#fbbf24', marginBottom: '20px', fontWeight: 700, borderBottom: '1px solid rgba(245, 158, 11, 0.2)', paddingBottom: '10px' }}>
            Customize Your Intro Details
          </h2>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '18px' }}>
            {[
              { id: 'standard', label: '💼 Standard (60s)' },
              { id: 'fresher', label: '🎓 New Graduate' },
              { id: 'elevator-30s', label: '⚡ Quick 30s Pitch' }
            ].map(t => (
              <button
                key={t.id}
                type="button"
                onClick={() => { setCustomScript(null); setTemplateStyle(t.id); }}
                style={{
                  padding: '7px 14px',
                  borderRadius: '20px',
                  border: templateStyle === t.id && customScript === null ? '1px solid #fbbf24' : '1px solid rgba(255, 255, 255, 0.14)',
                  background: templateStyle === t.id && customScript === null ? 'rgba(245, 158, 11, 0.22)' : '#0B172B',
                  color: templateStyle === t.id && customScript === null ? '#fbbf24' : '#cbd5e1',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                {t.label}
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
        <div className="dark-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderTop: '4px solid #ea580c' }}>
          <div>
            <h2 style={{ fontSize: '1.4rem', color: '#fbbf24', marginBottom: '16px', fontWeight: 700, borderBottom: '1px solid rgba(245, 158, 11, 0.2)', paddingBottom: '10px' }}>
              Generated Script Preview
            </h2>
            <div style={{
              background: '#0B172B',
              borderLeft: '4px solid #f59e0b',
              padding: '24px',
              borderRadius: '12px',
              fontSize: '1.05rem',
              lineHeight: '1.75',
              color: '#e2e8f0',
              whiteSpace: 'pre-wrap',
              border: '1px solid rgba(245, 158, 11, 0.2)',
              borderLeftWidth: '4px'
            }}>
              {generatedPitch}
            </div>
          </div>

          <div style={{ marginTop: '25px', display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
            <button
              onClick={handleSpeak}
              className="btn"
              style={{
                flex: 1,
                background: isSpeaking ? '#ef4444' : 'linear-gradient(135deg, #ea580c 0%, #f59e0b 100%)',
                padding: '14px',
                fontSize: '1rem',
                minWidth: '180px',
                fontWeight: 700,
                boxShadow: isSpeaking ? '0 0 20px rgba(239, 68, 68, 0.5)' : '0 4px 18px rgba(234, 88, 12, 0.45)'
              }}
            >
              <i className={`fas ${isSpeaking ? 'fa-stop' : 'fa-volume-up'}`} style={{ marginRight: '8px' }}></i>
              {isSpeaking ? 'Stop Audio Pitch' : '🔊 Listen to Audio Pitch'}
            </button>
            <button
              onClick={handleSavePitch}
              disabled={saving}
              className="btn"
              style={{
                flex: 1,
                background: 'linear-gradient(135deg, #c2410c 0%, #ea580c 100%)',
                padding: '14px',
                fontSize: '1rem',
                minWidth: '180px',
                fontWeight: 700,
                boxShadow: '0 4px 18px rgba(194, 65, 12, 0.45)'
              }}
            >
              <i className="fas fa-bookmark" style={{ marginRight: '8px' }}></i>
              {saving ? 'Saving...' : '💾 Save to Profile'}
            </button>
          </div>
        </div>
      </div>

      {/* Saved Pitches Library */}
      {savedPitches.length > 0 && (
        <div className="dark-card" style={{ marginTop: '30px', borderTop: '4px solid #f59e0b' }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: '1.25rem', color: '#fbbf24', fontWeight: 700 }}>
            📚 Saved Introduction Scripts ({savedPitches.length})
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
                  border: '1px solid rgba(245, 158, 11, 0.25)',
                  cursor: 'pointer'
                }}
              >
                <div style={{ fontWeight: 700, color: '#ffffff', fontSize: '0.95rem' }}>{p.title}</div>
                <div style={{ fontSize: '0.8rem', color: '#fbbf24', marginBottom: '8px' }}>{p.role_title}</div>
                <p style={{ margin: 0, fontSize: '0.84rem', color: '#94a3b8', lineHeight: '1.5' }}>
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
