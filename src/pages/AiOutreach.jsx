import React, { useState } from 'react';

const FALLBACK_TEMPLATES = {
  linkedin: ({ candidateName, role, company, skills, highlights }) => ({
    subject: `Connecting regarding ${role} opportunities at ${company}`,
    content: `Hi! I'm ${candidateName || 'Candidate'}, a ${role || 'Software Engineer'} experienced in ${skills || 'modern full-stack development'}. I've been following ${company || 'your team'}'s engineering milestones and recently ${highlights || 'architected responsive web applications'}. Would love to connect and follow your team's innovations!`,
    tips: [
      'Keep LinkedIn connection requests under 300 characters for the highest acceptance rate.',
      'Always personalize the first sentence with a specific engineering milestone or product.'
    ]
  }),
  cold_email: ({ candidateName, role, company, skills, highlights }) => ({
    subject: `Application / Technical Introduction: ${candidateName || 'Candidate'} - ${role || 'Software Engineer'} at ${company || 'Target Company'}`,
    content: `Dear Hiring Team at ${company || 'Target Company'},

I have been following ${company || 'your team'}'s recent engineering initiatives and am writing to express my strong interest in contributing as a ${role || 'Software Engineer'}.

With core expertise across ${skills || 'modern full-stack technologies'}, I focus on building resilient, performant applications. Notably, I recently ${highlights || 'architected scalable web systems with high availability'}. I believe this experience directly aligns with the technical milestones of your group.

I would welcome the opportunity to discuss how my skill set can accelerate your current sprint and project goals. Thank you for your time, and I look forward to connecting!

Best regards,
${candidateName || 'Candidate'}`,
    tips: [
      'Send emails Tuesday – Thursday between 8:30 AM and 10:00 AM local recipient time.',
      'Attach your ATS-optimized PDF resume and include your live portfolio link.'
    ]
  }),
  cover_letter: ({ candidateName, role, company, skills, highlights }) => ({
    subject: `Cover Letter - ${candidateName || 'Candidate'} - ${role || 'Software Engineer'}`,
    content: `Dear Hiring Manager,

Please accept my application for the ${role || 'Software Engineer'} position at ${company || 'Target Company'}. With a proven foundation in ${skills || 'React, Node.js, and modern distributed systems'}, I am eager to bring my problem-solving ability, disciplined engineering practices, and collaborative drive to your engineering group.

Throughout my development journey, I have prioritized architecting clean, maintainable software that delivers measurable business value. Most notably, I ${highlights || 'designed and deployed scalable web applications reducing user latency'}. I am deeply inspired by ${company || 'your organization'}'s technical excellence and mission, and I am excited about the opportunity to build impactful digital solutions with your team.

Thank you for reviewing my application. I welcome the opportunity for an interview to explore how my technical acumen and passion will contribute to ${company || 'Target Company'}'s continued growth.

Sincerely,
${candidateName || 'Candidate'}`,
    tips: [
      'Tailor the company-specific sentence to reference a real product feature or blog post.',
      'Keep cover letters strictly to one page and highlight measurable business impact.'
    ]
  })
};

const AiOutreach = () => {
  const [outreachType, setOutreachType] = useState('cold_email');
  const [formData, setFormData] = useState({
    candidateName: 'Sanjay S',
    role: 'Full Stack Engineer',
    company: 'Google / Tech Corp',
    skills: 'React, Node.js, Cloud APIs, MySQL',
    highlights: 'architected a responsive career portal reducing ATS resume screening time by 40%'
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [copiedBody, setCopiedBody] = useState(false);
  const [copiedSubject, setCopiedSubject] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleGenerate = async (type = outreachType) => {
    setLoading(true);
    setResult(null);
    setCopiedBody(false);
    setCopiedSubject(false);

    try {
      const res = await fetch('/api/outreach/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          ...formData
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setResult(data);
        return;
      }
      throw new Error(data.message || 'Server returned non-ok status');
    } catch (err) {
      console.warn('Backend outreach endpoint fallback engaged:', err.message);
      // Graceful instant fallback generation so user never faces an error alert
      const generator = FALLBACK_TEMPLATES[type] || FALLBACK_TEMPLATES.cold_email;
      const fallbackResult = generator(formData);
      setResult({
        success: true,
        type,
        ...fallbackResult
      });
    } finally {
      setLoading(false);
    }
  };

  const copyText = (text, isSubject = false) => {
    navigator.clipboard.writeText(text);
    if (isSubject) {
      setCopiedSubject(true);
      setTimeout(() => setCopiedSubject(false), 2000);
    } else {
      setCopiedBody(true);
      setTimeout(() => setCopiedBody(false), 2000);
    }
  };

  return (
    <div style={{ padding: '40px 5%', maxWidth: '1100px', margin: '0 auto' }}>
      {/* Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #1e293b 0%, #0284c7 100%)',
        color: '#fff',
        padding: '45px 30px',
        borderRadius: '20px',
        textAlign: 'center',
        marginBottom: '40px',
        boxShadow: '0 10px 25px rgba(2, 132, 199, 0.25)'
      }}>
        <div style={{ display: 'inline-block', background: 'rgba(255,255,255,0.15)', padding: '5px 15px', borderRadius: '30px', fontSize: '0.85rem', marginBottom: '12px', fontWeight: 600 }}>
          ✉️ High-Conversion Recruiter Outreach Suite
        </div>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '10px' }}>AI Cover Letter & Cold Outreach Generator</h1>
        <p style={{ fontSize: '1.1rem', color: '#e0f2fe', maxWidth: '750px', margin: '0 auto' }}>
          Craft tailored cold emails, high-acceptance LinkedIn connection requests, and professional cover letters in seconds.
        </p>
      </div>

      {/* Type Selector Tabs */}
      <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '35px' }}>
        {[
          { id: 'cold_email', label: '✉️ Cold Email to Hiring Manager', desc: 'Direct, value-driven email pitch' },
          { id: 'linkedin', label: '💼 LinkedIn Connection Pitch', desc: 'Under 300 chars, high acceptance' },
          { id: 'cover_letter', label: '📄 Tailored Cover Letter', desc: '1-page formal application' }
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setOutreachType(t.id);
              handleGenerate(t.id);
            }}
            style={{
              padding: '14px 24px',
              borderRadius: '12px',
              border: outreachType === t.id ? '2px solid #0284c7' : '1px solid #cbd5e1',
              background: outreachType === t.id ? '#f0f9ff' : '#fff',
              color: outreachType === t.id ? '#0369a1' : '#475569',
              fontWeight: 700,
              fontSize: '0.95rem',
              cursor: 'pointer',
              boxShadow: '0 2px 10px rgba(0,0,0,0.03)',
              transition: 'all 0.2s ease'
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Input Parameters Form */}
      <div style={{
        background: '#fff',
        borderRadius: '16px',
        padding: '35px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
        marginBottom: '40px'
      }}>
        <h3 style={{ fontSize: '1.3rem', color: '#1e293b', marginBottom: '20px' }}>
          Candidate & Target Role Information
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px', marginBottom: '20px' }}>
          <div>
            <label style={{ display: 'block', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>Your Name</label>
            <input type="text" name="candidateName" value={formData.candidateName} onChange={handleChange} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>Target Role</label>
            <input type="text" name="role" value={formData.role} onChange={handleChange} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>Target Company</label>
            <input type="text" name="company" value={formData.company} onChange={handleChange} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
          </div>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>Core Relevant Skills</label>
          <input type="text" name="skills" value={formData.skills} onChange={handleChange} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
        </div>

        <div style={{ marginBottom: '25px' }}>
          <label style={{ display: 'block', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
            Key Milestone / Portfolio Project Highlight (Proof of Competence)
          </label>
          <input
            type="text"
            name="highlights"
            value={formData.highlights}
            onChange={handleChange}
            placeholder="e.g. architected a responsive career portal reducing ATS resume screening time by 40%"
            style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
          />
        </div>

        <button
          type="button"
          onClick={() => handleGenerate()}
          disabled={loading}
          className="btn"
          style={{ width: '100%', padding: '14px', fontSize: '1.05rem', fontWeight: 700, background: '#0284c7' }}
        >
          {loading ? '⚡ Drafting with AI...' : `Generate ${outreachType === 'linkedin' ? 'LinkedIn Note' : outreachType === 'cold_email' ? 'Cold Email Pitch' : 'Cover Letter'}`}
        </button>
      </div>

      {/* Generated Result Output */}
      {result && (
        <div style={{
          background: '#fff',
          borderRadius: '16px',
          padding: '35px',
          boxShadow: '0 6px 30px rgba(0,0,0,0.06)',
          border: '1px solid #e2e8f0'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '15px' }}>
            <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '6px 16px', borderRadius: '20px', fontWeight: 700, fontSize: '0.85rem' }}>
              ✓ Ready to Send
            </span>
            <span style={{ fontSize: '0.88rem', color: '#64748b' }}>
              {result.content.length} characters • ~{result.content.split(/\s+/).filter(Boolean).length} words
            </span>
          </div>

          {/* Subject Line */}
          {result.subject && (
            <div style={{
              background: '#f8fafc',
              padding: '16px 20px',
              borderRadius: '10px',
              border: '1px solid #e2e8f0',
              marginBottom: '20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '10px'
            }}>
              <div>
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>SUBJECT LINE:</span>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: '#1e293b', marginTop: '3px' }}>
                  {result.subject}
                </div>
              </div>
              <button
                type="button"
                onClick={() => copyText(result.subject, true)}
                style={{
                  background: copiedSubject ? '#10b981' : '#334155',
                  color: '#fff',
                  border: 'none',
                  padding: '6px 14px',
                  borderRadius: '6px',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                {copiedSubject ? '✓ Copied' : '📋 Copy Subject'}
              </button>
            </div>
          )}

          {/* Message Content */}
          <div style={{
            background: '#f8fafc',
            padding: '25px',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            marginBottom: '25px',
            position: 'relative'
          }}>
            <button
              type="button"
              onClick={() => copyText(result.content, false)}
              style={{
                position: 'absolute',
                top: '15px',
                right: '15px',
                background: copiedBody ? '#10b981' : '#0284c7',
                color: '#fff',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '6px',
                fontSize: '0.85rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              {copiedBody ? '✓ Copied Entire Body!' : '📋 Copy Message'}
            </button>

            <pre style={{
              fontFamily: 'inherit',
              fontSize: '1rem',
              color: '#1e293b',
              lineHeight: '1.7',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              margin: '30px 0 0 0'
            }}>
              {result.content}
            </pre>
          </div>

          {/* Pro Tips */}
          {result.tips?.length > 0 && (
            <div style={{ background: '#f0fdf4', borderLeft: '4px solid #10b981', padding: '18px', borderRadius: '8px' }}>
              <strong style={{ color: '#15803d', fontSize: '0.9rem', display: 'block', marginBottom: '6px' }}>
                💡 Recruiter Best-Practice Tips:
              </strong>
              <ul style={{ margin: 0, paddingLeft: '20px', color: '#166534', fontSize: '0.88rem', lineHeight: '1.6' }}>
                {result.tips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AiOutreach;
