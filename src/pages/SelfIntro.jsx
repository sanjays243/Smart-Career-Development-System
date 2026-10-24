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
    <div style={{ padding: '40px 5%', maxWidth: '1100px', margin: '0 auto' }}>
      {/* Header Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
        color: '#fff',
        padding: '35px',
        borderRadius: '20px',
        textAlign: 'center',
        marginBottom: '40px',
        boxShadow: '0 10px 25px rgba(245, 158, 11, 0.2)'
      }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '10px' }}>Elevator Pitch & Self Introduction Generator</h1>
        <p style={{ fontSize: '1.1rem', color: '#fffbe8' }}>
          Craft a powerful 60-second self-introduction for interviews, networking, and hiring events.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '30px' }}>
        {/* Form Inputs */}
        <div style={{ background: '#fff', padding: '30px', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
          <h2 style={{ fontSize: '1.4rem', color: '#1e293b', marginBottom: '20px' }}>Customize Your Intro Details</h2>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Your Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Target Role / Designation</label>
            <input
              type="text"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Years of Experience</label>
            <input
              type="text"
              value={formData.experienceYears}
              onChange={(e) => setFormData({ ...formData, experienceYears: e.target.value })}
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Key Technical Skills</label>
            <input
              type="text"
              value={formData.skills}
              onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Main Achievement / Specialization</label>
            <input
              type="text"
              value={formData.highlight}
              onChange={(e) => setFormData({ ...formData, highlight: e.target.value })}
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>
        </div>

        {/* Generated Pitch & Audio Player */}
        <div style={{ background: '#fff', padding: '30px', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.06)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ fontSize: '1.4rem', color: '#1e293b', marginBottom: '15px' }}>Generated Script</h2>
            <div style={{
              background: '#f8fafc',
              borderLeft: '4px solid #f59e0b',
              padding: '20px',
              borderRadius: '8px',
              fontSize: '1.05rem',
              lineHeight: '1.7',
              color: '#334155',
              whiteSpace: 'pre-wrap'
            }}>
              {generatedPitch}
            </div>
          </div>

          <div style={{ marginTop: '25px', display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
            <button
              onClick={handleSpeak}
              className="btn"
              style={{ flex: 1, background: isSpeaking ? '#ef4444' : '#f59e0b', padding: '12px', fontSize: '1rem', minWidth: '180px' }}
            >
              <i className={`fas ${isSpeaking ? 'fa-stop' : 'fa-volume-up'}`} style={{ marginRight: '8px' }}></i>
              {isSpeaking ? 'Stop Audio Pitch' : 'Listen to Audio Pitch'}
            </button>
            <button
              onClick={handleSavePitch}
              disabled={saving}
              className="btn"
              style={{ flex: 1, background: '#3b82f6', padding: '12px', fontSize: '1rem', minWidth: '180px' }}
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
