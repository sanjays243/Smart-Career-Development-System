import React, { useState } from 'react';

const SelfIntro = () => {
  const [formData, setFormData] = useState({
    name: 'Sanjay',
    role: 'Full Stack Developer',
    experienceYears: '2',
    skills: 'React, Node.js, Express, MySQL, REST APIs',
    highlight: 'building scalable web applications and optimizing database queries'
  });

  const [isSpeaking, setIsSpeaking] = useState(false);

  const generatedPitch = `Hello! My name is ${formData.name}. I am a passionate ${formData.role} with ${formData.experienceYears} years of experience in the tech industry. 

My core expertise includes ${formData.skills}. I specialize in ${formData.highlight}. 

I am excited to bring my technical skills, problem-solving mindset, and dedication to high-quality code to a forward-thinking team. Thank you for this opportunity!`;

  const [saving, setSaving] = useState(false);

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
      {/* Header Banner */}
      <div style={{
        background: 'radial-gradient(circle at 80% 30%, rgba(22, 139, 255, 0.22) 0%, rgba(55, 213, 255, 0.12) 40%, transparent 65%), linear-gradient(135deg, rgba(82, 106, 137, 0.25) 0%, rgba(23, 40, 63, 0.85) 60%, var(--color-midnight-navy) 100%)',
        color: '#fff',
        padding: '50px 35px',
        borderRadius: '24px',
        textAlign: 'center',
        marginBottom: '40px',
        border: '1px solid rgba(55, 213, 255, 0.25)',
        boxShadow: '0 10px 30px rgba(11, 23, 43, 0.4), 0 0 25px rgba(22, 139, 255, 0.12)'
      }}>
        <div style={{
          display: 'inline-block',
          background: 'rgba(22, 139, 255, 0.15)',
          color: '#37D5FF',
          padding: '6px 20px',
          borderRadius: '30px',
          fontSize: '0.85rem',
          marginBottom: '15px',
          fontWeight: 700,
          border: '1px solid rgba(55, 213, 255, 0.35)',
          boxShadow: '0 0 16px rgba(55, 213, 255, 0.2)'
        }}>
          ⚡ Audio Pitch & 60-Second Interview Opener
        </div>
        <h1 style={{ fontSize: '2.6rem', marginBottom: '12px', fontWeight: 800 }}>Elevator Pitch & Self Introduction</h1>
        <p style={{ fontSize: '1.1rem', color: '#cbd5e1', maxWidth: '720px', margin: '0 auto', lineHeight: '1.6' }}>
          Craft a powerful 60-second self-introduction for interviews, networking, and hiring events with instant audio playback.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '30px' }}>
        {/* Form Inputs */}
        <div className="dark-card">
          <h2 style={{ fontSize: '1.4rem', color: '#37D5FF', marginBottom: '20px', fontWeight: 700, borderBottom: '1px solid rgba(55, 213, 255, 0.15)', paddingBottom: '10px' }}>
            Customize Your Intro Details
          </h2>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>Your Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>Target Role / Designation</label>
            <input
              type="text"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>Years of Experience</label>
            <input
              type="text"
              value={formData.experienceYears}
              onChange={(e) => setFormData({ ...formData, experienceYears: e.target.value })}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>Key Technical Skills</label>
            <input
              type="text"
              value={formData.skills}
              onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>Main Achievement / Specialization</label>
            <input
              type="text"
              value={formData.highlight}
              onChange={(e) => setFormData({ ...formData, highlight: e.target.value })}
            />
          </div>
        </div>

        {/* Generated Pitch & Audio Player */}
        <div className="dark-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ fontSize: '1.4rem', color: '#37D5FF', marginBottom: '16px', fontWeight: 700, borderBottom: '1px solid rgba(55, 213, 255, 0.15)', paddingBottom: '10px' }}>
              Generated Script Preview
            </h2>
            <div style={{
              background: '#0B172B',
              borderLeft: '4px solid #168BFF',
              padding: '24px',
              borderRadius: '12px',
              fontSize: '1.05rem',
              lineHeight: '1.75',
              color: '#e2e8f0',
              whiteSpace: 'pre-wrap',
              border: '1px solid rgba(55, 213, 255, 0.12)',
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
                background: isSpeaking ? '#ef4444' : 'linear-gradient(135deg, #168BFF 0%, #7655FF 100%)',
                padding: '14px',
                fontSize: '1rem',
                minWidth: '180px',
                fontWeight: 700,
                boxShadow: isSpeaking ? '0 0 20px rgba(239, 68, 68, 0.5)' : '0 4px 18px rgba(22, 139, 255, 0.45)'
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
                background: 'linear-gradient(135deg, #168BFF 0%, #7655FF 100%)',
                padding: '14px',
                fontSize: '1rem',
                minWidth: '180px',
                fontWeight: 700,
                boxShadow: '0 4px 18px rgba(22, 139, 255, 0.45)'
              }}
            >
              {saving ? 'Saving...' : '💾 Save Pitch'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SelfIntro;
