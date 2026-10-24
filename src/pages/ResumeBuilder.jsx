import React, { useState } from 'react';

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

  const handleSaveResume = async () => {
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch('/api/resumes', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          title: `${formData.firstname} ${formData.lastname} - ${formData.designation}`,
          resumeData: formData
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        alert('✅ Resume saved to database successfully!');
      } else {
        alert(data.message || 'Failed to save resume.');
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
    <div style={{ padding: '40px 5%', maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h1 style={{ fontSize: '2.5rem', color: '#1e293b', fontWeight: 800 }}>Live Resume Builder</h1>
        <p style={{ color: '#64748b', fontSize: '1.1rem', marginBottom: '20px' }}>Fill in your details to generate a real-time, print-ready ATS resume.</p>
        
        <div style={{ display: 'flex', justifyContent: 'center', gap: '15px' }}>
          <button
            onClick={handleSaveResume}
            disabled={saving}
            className="btn"
            style={{ padding: '10px 22px', fontSize: '0.95rem', background: '#3b82f6', border: 'none' }}
          >
            {saving ? 'Saving...' : '💾 Save Resume to Database'}
          </button>
          <button
            onClick={handlePrint}
            className="btn"
            style={{ padding: '10px 22px', fontSize: '0.95rem', background: '#10b981', border: 'none' }}
          >
            🖨️ Print / Download PDF
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '30px', alignItems: 'start' }}>
        {/* Form Inputs */}
        <div style={{ background: '#fff', padding: '30px', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
          <h2 style={{ fontSize: '1.4rem', color: '#3e61ad', marginBottom: '20px', borderBottom: '2px solid #eef2fa', paddingBottom: '8px' }}>
            1. Personal Details
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>First Name</label>
              <input type="text" name="firstname" value={formData.firstname} onChange={handleChange} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>Last Name</label>
              <input type="text" name="lastname" value={formData.lastname} onChange={handleChange} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
            </div>
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>Job Title / Designation</label>
            <input type="text" name="designation" value={formData.designation} onChange={handleChange} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>Email</label>
              <input type="email" name="email" value={formData.email} onChange={handleChange} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>Phone</label>
              <input type="text" name="phone" value={formData.phone} onChange={handleChange} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
            </div>
          </div>

          <div style={{ marginBottom: '25px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>Summary</label>
            <textarea name="summary" rows="3" value={formData.summary} onChange={handleChange} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}></textarea>
          </div>

          <h2 style={{ fontSize: '1.4rem', color: '#3e61ad', marginBottom: '20px', borderBottom: '2px solid #eef2fa', paddingBottom: '8px' }}>
            2. Experience & Education
          </h2>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>Experience Position & Company</label>
            <input type="text" name="experienceTitle" value={formData.experienceTitle} onChange={handleChange} placeholder="Position" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', marginBottom: '8px' }} />
            <input type="text" name="experienceCompany" value={formData.experienceCompany} onChange={handleChange} placeholder="Company" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>Experience Description</label>
            <textarea name="experienceDescription" rows="2" value={formData.experienceDescription} onChange={handleChange} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}></textarea>
          </div>

          <div style={{ marginBottom: '25px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>Degree & University</label>
            <input type="text" name="educationDegree" value={formData.educationDegree} onChange={handleChange} placeholder="Degree" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', marginBottom: '8px' }} />
            <input type="text" name="educationSchool" value={formData.educationSchool} onChange={handleChange} placeholder="School / University" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
          </div>

          <h2 style={{ fontSize: '1.4rem', color: '#3e61ad', marginBottom: '20px', borderBottom: '2px solid #eef2fa', paddingBottom: '8px' }}>
            3. Skills & Achievements
          </h2>

          <div style={{ marginBottom: '25px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>Skills (comma separated)</label>
            <input type="text" name="skills" value={formData.skills} onChange={handleChange} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
          </div>

          <button onClick={handlePrint} className="btn" style={{ width: '100%', padding: '12px' }}>
            <i className="fas fa-print" style={{ marginRight: '8px' }}></i> Print / Download PDF
          </button>
        </div>

        {/* Live Resume Preview Card */}
        <div style={{
          background: '#fff',
          padding: '40px',
          borderRadius: '16px',
          boxShadow: '0 8px 30px rgba(0,0,0,0.08)',
          border: '1px solid #e2e8f0',
          position: 'sticky',
          top: '100px'
        }}>
          <div style={{ borderBottom: '2px solid #3e61ad', paddingBottom: '20px', marginBottom: '25px' }}>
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
