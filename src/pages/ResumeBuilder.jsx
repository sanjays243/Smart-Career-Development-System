import React, { useState, useEffect } from 'react';

const ResumeBuilder = () => {
  const [formData, setFormData] = useState({
    firstname: 'John',
    lastname: 'Doe',
    designation: 'Software Developer',
    email: 'john.doe@example.com',
    phone: '+1 234 567 8900',
    address: 'New York, USA',
    summary: 'Passionate and results-driven software engineer with 3+ years of experience building modern web applications.',
    achievements: 'Best Developer Award 2024, Certified AWS Solutions Architect',
    experienceTitle: 'Full Stack Engineer',
    experienceCompany: 'Tech Corp',
    experienceDuration: '2022 - Present',
    experienceDescription: 'Developed RESTful APIs and modern frontend components using React and Node.js.',
    educationDegree: 'B.S. in Computer Science',
    educationSchool: 'State University',
    educationYear: '2018 - 2022',
    skills: 'React, JavaScript, Node.js, Express, SQL, Git, HTML/CSS'
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const [saving, setSaving] = useState(false);
  const [savedResumes, setSavedResumes] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const loadSavedResumes = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch('/api/resumes', { headers });
      const data = await res.json();
      if (res.ok && data.success) {
        setSavedResumes(data.resumes || []);
      }
    } catch {}
  };

  useEffect(() => {
    loadSavedResumes();
  }, []);

  const handleSaveResume = async () => {
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const isUpdate = Boolean(editingId);
      const url = isUpdate ? `/api/resumes/${editingId}` : '/api/resumes';
      const method = isUpdate ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers,
        body: JSON.stringify({
          title: `${formData.firstname} ${formData.lastname} - ${formData.designation}`,
          resumeData: formData
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        alert(isUpdate ? '✅ Resume updated successfully!' : '✅ Resume saved to database successfully!');
        loadSavedResumes();
      } else {
        alert(data.message || 'Failed to save resume.');
      }
    } catch (err) {
      alert('Could not connect to backend server.');
    } finally {
      setSaving(false);
    }
  };

  const handleLoadResume = (item) => {
    const parsed = typeof item.resume_data === 'string' ? JSON.parse(item.resume_data) : item.resume_data;
    if (parsed) {
      setFormData(parsed);
      setEditingId(item.id);
    }
  };

  const handleDeleteResume = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch(`/api/resumes/${id}`, { method: 'DELETE', headers });
      if (res.ok) {
        if (editingId === id) setEditingId(null);
        loadSavedResumes();
      }
    } catch {}
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div style={{ padding: '40px 5%', maxWidth: '1400px', margin: '0 auto', color: '#f8fafc' }}>
      {/* Header Banner - Ruby Rose Theme */}
      <div style={{
        background: 'linear-gradient(135deg, #3b071e 0%, #831843 45%, #be123c 85%, #e11d48 100%)',
        color: '#fff',
        padding: '50px 35px',
        borderRadius: '24px',
        textAlign: 'center',
        marginBottom: '40px',
        border: '1px solid rgba(225, 29, 72, 0.45)',
        boxShadow: '0 14px 40px rgba(59, 7, 30, 0.6), 0 0 30px rgba(225, 29, 72, 0.25)'
      }}>
        <div style={{
          display: 'inline-block',
          background: 'rgba(225, 29, 72, 0.2)',
          color: '#fb7185',
          padding: '6px 20px',
          borderRadius: '30px',
          fontSize: '0.85rem',
          fontWeight: 700,
          marginBottom: '15px',
          border: '1px solid rgba(251, 113, 133, 0.45)',
          boxShadow: '0 0 16px rgba(225, 29, 72, 0.3)'
        }}>
          📄 Professional ATS-Formatted Resume Generator
        </div>
        <h1 style={{ fontSize: '2.6rem', color: '#ffffff', fontWeight: 800, marginBottom: '10px' }}>
          Live Resume Builder
        </h1>
        <p style={{ color: '#ffe4e6', fontSize: '1.1rem', marginBottom: '24px', maxWidth: '650px', margin: '0 auto 24px' }}>
          Fill in your credentials to generate a real-time, print-ready ATS resume formatted for top tech hiring systems.
        </p>
        
        <div style={{ display: 'flex', justifyContent: 'center', gap: '15px', flexWrap: 'wrap' }}>
          <button
            onClick={handleSaveResume}
            disabled={saving}
            className="btn"
            style={{
              padding: '12px 28px',
              fontSize: '0.95rem',
              fontWeight: 700,
              background: 'linear-gradient(135deg, #be123c 0%, #e11d48 100%)',
              border: 'none',
              boxShadow: '0 4px 18px rgba(225, 29, 72, 0.45)'
            }}
          >
            {saving ? 'Saving...' : editingId ? '💾 Update Saved Resume' : '💾 Save Resume to Database'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="btn btn-secondary"
              style={{ padding: '12px 22px', fontSize: '0.92rem' }}
            >
              + Save as New Copy
            </button>
          )}
          <button
            onClick={handlePrint}
            className="btn"
            style={{
              padding: '12px 28px',
              fontSize: '0.95rem',
              fontWeight: 700,
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              border: 'none',
              boxShadow: '0 0 20px rgba(16, 185, 129, 0.4)'
            }}
          >
            🖨️ Print / Download PDF
          </button>
        </div>
      </div>

      {/* Saved Resumes Library */}
      {savedResumes.length > 0 && (
        <div className="dark-card" style={{ marginBottom: '30px', padding: '24px', borderTop: '4px solid #e11d48' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
            <h3 style={{ margin: 0, fontSize: '1.15rem', color: '#ffffff', fontWeight: 700 }}>
              📚 Saved Resumes ({savedResumes.length})
            </h3>
            <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>Click any saved resume to load & edit</span>
          </div>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            {savedResumes.map(item => (
              <div key={item.id} style={{
                background: '#0B172B',
                border: editingId === item.id ? '1px solid #fb7185' : '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '10px',
                padding: '10px 14px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}>
                <button
                  type="button"
                  onClick={() => handleLoadResume(item)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: editingId === item.id ? '#fb7185' : '#f8fafc',
                    fontWeight: 600,
                    fontSize: '0.88rem',
                    cursor: 'pointer'
                  }}
                >
                  📄 {item.title}
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteResume(item.id)}
                  title="Delete resume"
                  style={{
                    background: 'rgba(239, 68, 68, 0.15)',
                    color: '#f87171',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '3px 8px',
                    fontSize: '0.78rem',
                    cursor: 'pointer'
                  }}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))', gap: '30px', alignItems: 'start' }}>
        {/* Form Inputs in Dark Card */}
        <div className="dark-card">
          <h2 style={{ fontSize: '1.3rem', color: '#38bdf8', marginBottom: '20px', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '10px', fontWeight: 700 }}>
            1. Personal Details
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>First Name</label>
              <input type="text" name="firstname" value={formData.firstname} onChange={handleChange} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>Last Name</label>
              <input type="text" name="lastname" value={formData.lastname} onChange={handleChange} />
            </div>
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>Job Title / Designation</label>
            <input type="text" name="designation" value={formData.designation} onChange={handleChange} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>Email</label>
              <input type="email" name="email" value={formData.email} onChange={handleChange} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>Phone</label>
              <input type="text" name="phone" value={formData.phone} onChange={handleChange} />
            </div>
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>Address / Location</label>
            <input type="text" name="address" value={formData.address} onChange={handleChange} />
          </div>

          <div style={{ marginBottom: '25px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>Professional Summary</label>
            <textarea name="summary" rows="3" value={formData.summary} onChange={handleChange}></textarea>
          </div>

          <h2 style={{ fontSize: '1.3rem', color: '#38bdf8', marginBottom: '20px', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '10px', fontWeight: 700 }}>
            2. Experience & Education
          </h2>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>Experience Position & Company</label>
            <input type="text" name="experienceTitle" value={formData.experienceTitle} onChange={handleChange} placeholder="Position" style={{ marginBottom: '8px' }} />
            <input type="text" name="experienceCompany" value={formData.experienceCompany} onChange={handleChange} placeholder="Company" />
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>Duration</label>
            <input type="text" name="experienceDuration" value={formData.experienceDuration} onChange={handleChange} placeholder="e.g. 2022 - Present" />
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>Experience Description</label>
            <textarea name="experienceDescription" rows="2" value={formData.experienceDescription} onChange={handleChange}></textarea>
          </div>

          <div style={{ marginBottom: '25px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>Degree & University</label>
            <input type="text" name="educationDegree" value={formData.educationDegree} onChange={handleChange} placeholder="Degree" style={{ marginBottom: '8px' }} />
            <input type="text" name="educationSchool" value={formData.educationSchool} onChange={handleChange} placeholder="School / University" />
          </div>

          <h2 style={{ fontSize: '1.3rem', color: '#38bdf8', marginBottom: '20px', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '10px', fontWeight: 700 }}>
            3. Skills & Achievements
          </h2>

          <div style={{ marginBottom: '25px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>Skills (comma separated)</label>
            <input type="text" name="skills" value={formData.skills} onChange={handleChange} />
          </div>

          <button
            onClick={handlePrint}
            className="btn"
            style={{
              width: '100%',
              padding: '14px',
              fontSize: '1rem',
              fontWeight: 700,
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              boxShadow: '0 0 20px rgba(16, 185, 129, 0.4)'
            }}
          >
            <i className="fas fa-print" style={{ marginRight: '8px' }}></i> Print / Download PDF
          </button>
        </div>

        {/* Live Resume Preview Card */}
        <div style={{
          background: '#ffffff',
          color: '#1e293b',
          padding: '40px',
          borderRadius: '16px',
          boxShadow: '0 12px 40px rgba(0, 0, 0, 0.35), 0 0 0 1px rgba(255, 255, 255, 0.2)',
          position: 'sticky',
          top: '100px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '4px 12px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 700 }}>
              📄 ATS-OPTIMIZED DOCUMENT PREVIEW
            </span>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Ready for PDF Export</span>
          </div>
          <div style={{ borderBottom: '2px solid #2563eb', paddingBottom: '20px', marginBottom: '25px' }}>
            <h1 style={{ fontSize: '2.2rem', color: '#1e293b', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 800 }}>
              {formData.firstname} {formData.lastname}
            </h1>
            <h3 style={{ color: '#3e61ad', fontSize: '1.1rem', fontWeight: 600, marginTop: '4px' }}>
              {formData.designation}
            </h3>

            <div style={{ marginTop: '12px', fontSize: '0.88rem', color: '#64748b', display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
              <span><i className="fas fa-envelope"></i> {formData.email}</span>
              <span><i className="fas fa-phone"></i> {formData.phone}</span>
              <span><i className="fas fa-map-marker-alt"></i> {formData.address}</span>
            </div>
          </div>

          {/* Summary */}
          {formData.summary && (
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ fontSize: '1rem', color: '#1e293b', textTransform: 'uppercase', letterSpacing: '1px', borderBottom: '1px solid #cbd5e1', paddingBottom: '4px', marginBottom: '8px' }}>
                Professional Summary
              </h4>
              <p style={{ fontSize: '0.92rem', color: '#475569', lineHeight: '1.6' }}>{formData.summary}</p>
            </div>
          )}

          {/* Experience */}
          <div style={{ marginBottom: '20px' }}>
            <h4 style={{ fontSize: '1rem', color: '#1e293b', textTransform: 'uppercase', letterSpacing: '1px', borderBottom: '1px solid #cbd5e1', paddingBottom: '4px', marginBottom: '8px' }}>
              Work Experience
            </h4>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <strong style={{ fontSize: '0.98rem', color: '#1e293b' }}>{formData.experienceTitle}</strong>
              <span style={{ fontSize: '0.85rem', color: '#64748b' }}>{formData.experienceDuration}</span>
            </div>
            <div style={{ fontSize: '0.9rem', color: '#3e61ad', fontWeight: 500, marginBottom: '6px' }}>{formData.experienceCompany}</div>
            <p style={{ fontSize: '0.9rem', color: '#475569', lineHeight: '1.5' }}>{formData.experienceDescription}</p>
          </div>

          {/* Education */}
          <div style={{ marginBottom: '20px' }}>
            <h4 style={{ fontSize: '1rem', color: '#1e293b', textTransform: 'uppercase', letterSpacing: '1px', borderBottom: '1px solid #cbd5e1', paddingBottom: '4px', marginBottom: '8px' }}>
              Education
            </h4>
            <strong style={{ fontSize: '0.95rem', color: '#1e293b' }}>{formData.educationDegree}</strong>
            <div style={{ fontSize: '0.9rem', color: '#64748b' }}>{formData.educationSchool} ({formData.educationYear})</div>
          </div>

          {/* Skills */}
          {formData.skills && (
            <div>
              <h4 style={{ fontSize: '1rem', color: '#1e293b', textTransform: 'uppercase', letterSpacing: '1px', borderBottom: '1px solid #cbd5e1', paddingBottom: '4px', marginBottom: '8px' }}>
                Skills & Competencies
              </h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {formData.skills.split(',').map((skill, idx) => (
                  <span key={idx} style={{ background: '#eef2fa', color: '#3e61ad', padding: '4px 10px', borderRadius: '4px', fontSize: '0.85rem', fontWeight: 500 }}>
                    {skill.trim()}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResumeBuilder;
