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
    } else {
      const utterance = new SpeechSynthesisUtterance(generatedPitch);
      utterance.rate = 0.95;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
    }
  };

  return (
    <div style={{ padding: '40px 5%', maxWidth: '1100px', margin: '0 auto', color: '#f8fafc' }}>
      {/* Header Banner */}
      <div style={{
        background: 'radial-gradient(circle at 80% 20%, rgba(245, 158, 11, 0.25) 0%, transparent 60%), linear-gradient(135deg, #0f172a 0%, #451a03 100%)',
        color: '#fff',
        padding: '45px 35px',
        borderRadius: '24px',
        textAlign: 'center',
        marginBottom: '40px',
        border: '1px solid rgba(245, 158, 11, 0.35)',
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.4), 0 0 25px rgba(245, 158, 11, 0.2)'
      }}>
        <div style={{
          display: 'inline-block',
          background: 'rgba(245, 158, 11, 0.15)',
          color: '#fbbf24',
          border: '1px solid rgba(245, 158, 11, 0.4)',
          padding: '6px 18px',
          borderRadius: '30px',
          fontSize: '0.85rem',
          fontWeight: 700,
          marginBottom: '15px'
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
          <h2 style={{ fontSize: '1.4rem', color: '#fbbf24', marginBottom: '20px', fontWeight: 700, borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '10px' }}>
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
            <h2 style={{ fontSize: '1.4rem', color: '#38bdf8', marginBottom: '16px', fontWeight: 700, borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '10px' }}>
              Generated Script Preview
            </h2>
            <div style={{
              background: '#09101f',
              borderLeft: '4px solid #fbbf24',
              padding: '24px',
              borderRadius: '12px',
              fontSize: '1.05rem',
              lineHeight: '1.75',
              color: '#e2e8f0',
              whiteSpace: 'pre-wrap',
              border: '1px solid rgba(255, 255, 255, 0.08)',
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
                background: isSpeaking ? '#ef4444' : 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                padding: '14px',
                fontSize: '1rem',
                minWidth: '180px',
                fontWeight: 700,
                boxShadow: isSpeaking ? '0 0 20px rgba(239, 68, 68, 0.5)' : '0 0 20px rgba(245, 158, 11, 0.4)'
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
                background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
                padding: '14px',
                fontSize: '1rem',
                minWidth: '180px',
                fontWeight: 700,
                boxShadow: '0 4px 15px rgba(79, 70, 229, 0.4)'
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
