import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const STATUS_META = {
  Wishlist: { bg: 'rgba(148, 163, 184, 0.18)', color: '#cbd5e1', border: 'rgba(148, 163, 184, 0.35)' },
  Applied: { bg: 'rgba(22, 139, 255, 0.2)', color: '#37D5FF', border: 'rgba(55, 213, 255, 0.4)' },
  Interviewing: { bg: 'rgba(245, 158, 11, 0.2)', color: '#fbbf24', border: 'rgba(251, 191, 36, 0.4)' },
  Offer: { bg: 'rgba(16, 185, 129, 0.2)', color: '#34d399', border: 'rgba(52, 211, 153, 0.45)' },
  Rejected: { bg: 'rgba(239, 68, 68, 0.18)', color: '#f87171', border: 'rgba(248, 113, 113, 0.35)' }
};

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');

  // New Job Form State
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('Applied');
  const [salary, setSalary] = useState('');
  const [jobUrl, setJobUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [addingJob, setAddingJob] = useState(false);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch('/api/dashboard/summary', { headers });
      const data = await res.json();
      if (res.ok && data.success) {
        setSummary(data);
        setJobs(data.jobs || []);
        localStorage.setItem('sc_jobs_cache', JSON.stringify(data.jobs || []));
        return;
      }
      throw new Error('Summary unavailable');
    } catch {
      // Resilient localStorage fallback if backend server is offline
      const cachedJobs = JSON.parse(localStorage.getItem('sc_jobs_cache') || '[]');
      const localAts = JSON.parse(localStorage.getItem('sc_ats_history') || '[]');
      const localInterviews = JSON.parse(localStorage.getItem('sc_interview_history') || '[]');
      const bestAts = localAts.length > 0 ? Math.max(...localAts.map(x => Number(x.score) || 0)) : 0;
      const avgInt = localInterviews.length > 0
        ? Math.round(localInterviews.reduce((s, x) => s + (Number(x.overallScore || x.score) || 0), 0) / localInterviews.length)
        : 0;

      setJobs(cachedJobs);
      setSummary({
        aiEngine: { provider: 'Built-in NLP Heuristics Engine', geminiConfigured: false },
        databaseMode: 'Offline Browser Cache',
        stats: {
          savedResumes: 0,
          atsScansCount: localAts.length,
          bestAtsScore: bestAts,
          interviewsCount: localInterviews.length,
          avgInterviewScore: avgInt,
          savedPitchesCount: 0,
          inboxTotal: 0,
          inboxUnread: 0,
          jobsTotal: cachedJobs.length,
          jobsInterviewing: cachedJobs.filter(j => j.status === 'Interviewing').length,
          jobsOffers: cachedJobs.filter(j => j.status === 'Offer').length
        },
        recentAtsScans: localAts.slice(0, 5),
        recentInterviews: localInterviews.slice(0, 5),
        savedResumes: []
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleAddJob = async (e) => {
    e.preventDefault();
    if (!company.trim() || !role.trim()) return;

    setAddingJob(true);
    try {
      const token = localStorage.getItem('token');
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch('/api/dashboard/jobs', {
        method: 'POST',
        headers,
        body: JSON.stringify({ company, role, status, salary, jobUrl, notes })
      });
      const data = await res.json();
      if (res.ok && data.success && data.job) {
        const updated = [data.job, ...jobs];
        setJobs(updated);
        localStorage.setItem('sc_jobs_cache', JSON.stringify(updated));
      } else {
        throw new Error('API fallback');
      }
    } catch {
      const localJob = {
        id: Date.now(),
        company: company.trim(),
        role: role.trim(),
        status,
        salary,
        job_url: jobUrl,
        notes,
        applied_at: new Date().toISOString()
      };
      const updated = [localJob, ...jobs];
      setJobs(updated);
      localStorage.setItem('sc_jobs_cache', JSON.stringify(updated));
    } finally {
      setCompany('');
      setRole('');
      setSalary('');
      setJobUrl('');
      setNotes('');
      setAddingJob(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    const updated = jobs.map(j => (String(j.id) === String(id) ? { ...j, status: newStatus } : j));
    setJobs(updated);
    localStorage.setItem('sc_jobs_cache', JSON.stringify(updated));

    try {
      const token = localStorage.getItem('token');
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;
      await fetch(`/api/dashboard/jobs/${id}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ status: newStatus })
      });
    } catch {}
  };

  const handleDeleteJob = async (id) => {
    const updated = jobs.filter(j => String(j.id) !== String(id));
    setJobs(updated);
    localStorage.setItem('sc_jobs_cache', JSON.stringify(updated));

    try {
      const token = localStorage.getItem('token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      await fetch(`/api/dashboard/jobs/${id}`, { method: 'DELETE', headers });
    } catch {}
  };

  const roadmapCompleted = Object.values(JSON.parse(localStorage.getItem('sc_roadmap_checks') || '{}')).filter(Boolean).length;
  const stats = summary?.stats || {};
  const readinessScore = Math.min(
    100,
    Math.round(
      ((stats.bestAtsScore || 0) * 0.4) +
      ((stats.avgInterviewScore || 0) * 0.4) +
      Math.min(20, (jobs.length * 4) + (roadmapCompleted * 2))
    )
  );

  const visibleJobs = statusFilter === 'All' ? jobs : jobs.filter(j => j.status === statusFilter);

  return (
    <div style={{ padding: '40px 5%', maxWidth: '1280px', margin: '0 auto', color: '#f8fafc' }}>
      {/* Header Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #0b172b 0%, #17283f 45%, #168bff 90%, #37d5ff 100%)',
        color: '#fff',
        padding: '48px 35px',
        borderRadius: '24px',
        textAlign: 'center',
        marginBottom: '35px',
        border: '1px solid rgba(55, 213, 255, 0.45)',
        boxShadow: '0 14px 40px rgba(11, 23, 43, 0.65), 0 0 30px rgba(22, 139, 255, 0.25)'
      }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '10px',
          background: 'rgba(11, 23, 43, 0.55)',
          color: '#37D5FF',
          padding: '6px 20px',
          borderRadius: '30px',
          fontSize: '0.85rem',
          marginBottom: '14px',
          fontWeight: 700,
          border: '1px solid rgba(55, 213, 255, 0.45)'
        }}>
          <span>📊 Career Command Center</span>
          <span>•</span>
          <span>AI Engine: {summary?.aiEngine?.geminiConfigured ? 'Gemini LLM Active' : 'NLP Heuristics Active'}</span>
        </div>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '10px', fontWeight: 800 }}>
          Career Analytics & Job Application Tracker
        </h1>
        <p style={{ fontSize: '1.05rem', color: '#e0f2fe', maxWidth: '760px', margin: '0 auto', lineHeight: '1.6' }}>
          Monitor your ATS readiness, mock interview trajectory, roadmap milestones, recruiter inbox, and live job application pipeline in one place.
        </p>
      </div>

      {/* KPI Metrics Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(215px, 1fr))', gap: '20px', marginBottom: '35px' }}>
        <div className="dark-card" style={{ padding: '24px', borderTop: '4px solid #37D5FF' }}>
          <div style={{ fontSize: '0.8rem', color: '#849BB8', fontWeight: 700, textTransform: 'uppercase' }}>Overall Readiness</div>
          <div style={{ fontSize: '2.4rem', fontWeight: 800, color: '#37D5FF', marginTop: '6px' }}>{readinessScore}%</div>
          <div style={{ fontSize: '0.82rem', color: '#cbd5e1', marginTop: '4px' }}>Combined ATS, Voice & Activity</div>
        </div>

        <div className="dark-card" style={{ padding: '24px', borderTop: '4px solid #2563eb' }}>
          <div style={{ fontSize: '0.8rem', color: '#849BB8', fontWeight: 700, textTransform: 'uppercase' }}>Best ATS Score</div>
          <div style={{ fontSize: '2.4rem', fontWeight: 800, color: '#60a5fa', marginTop: '6px' }}>{stats.bestAtsScore || 0}%</div>
          <div style={{ fontSize: '0.82rem', color: '#cbd5e1', marginTop: '4px' }}>{stats.atsScansCount || 0} resume scan(s) completed</div>
        </div>

        <div className="dark-card" style={{ padding: '24px', borderTop: '4px solid #10b981' }}>
          <div style={{ fontSize: '0.8rem', color: '#849BB8', fontWeight: 700, textTransform: 'uppercase' }}>Avg Interview Score</div>
          <div style={{ fontSize: '2.4rem', fontWeight: 800, color: '#34d399', marginTop: '6px' }}>{stats.avgInterviewScore || 0}%</div>
          <div style={{ fontSize: '0.82rem', color: '#cbd5e1', marginTop: '4px' }}>{stats.interviewsCount || 0} voice round(s) evaluated</div>
        </div>

        <div className="dark-card" style={{ padding: '24px', borderTop: '4px solid #f59e0b' }}>
          <div style={{ fontSize: '0.8rem', color: '#849BB8', fontWeight: 700, textTransform: 'uppercase' }}>Active Applications</div>
          <div style={{ fontSize: '2.4rem', fontWeight: 800, color: '#fbbf24', marginTop: '6px' }}>{jobs.length}</div>
          <div style={{ fontSize: '0.82rem', color: '#cbd5e1', marginTop: '4px' }}>
            {jobs.filter(j => j.status === 'Interviewing').length} interviewing • {jobs.filter(j => j.status === 'Offer').length} offer(s)
          </div>
        </div>

        <div className="dark-card" style={{ padding: '24px', borderTop: '4px solid #8b5cf6' }}>
          <div style={{ fontSize: '0.8rem', color: '#849BB8', fontWeight: 700, textTransform: 'uppercase' }}>Recruiter Inbox</div>
          <div style={{ fontSize: '2.4rem', fontWeight: 800, color: '#c084fc', marginTop: '6px' }}>{stats.inboxTotal || 0}</div>
          <div style={{ fontSize: '0.82rem', color: '#cbd5e1', marginTop: '4px' }}>
            {stats.inboxUnread || 0} unread inquiry message(s)
          </div>
        </div>
      </div>

      {/* Job Application Tracker */}
      <div className="dark-card" style={{ marginBottom: '35px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '22px' }}>
          <div>
            <h2 style={{ fontSize: '1.5rem', color: '#ffffff', fontWeight: 800, margin: 0 }}>
              📌 Job Application Pipeline Tracker
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '0.9rem', margin: '4px 0 0' }}>
              Log roles you applied for and update interview stages in real time.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {['All', 'Wishlist', 'Applied', 'Interviewing', 'Offer', 'Rejected'].map(stage => (
              <button
                key={stage}
                type="button"
                onClick={() => setStatusFilter(stage)}
                style={{
                  padding: '6px 14px',
                  borderRadius: '20px',
                  border: statusFilter === stage ? '1px solid #37D5FF' : '1px solid rgba(82, 106, 137, 0.4)',
                  background: statusFilter === stage ? 'rgba(22, 139, 255, 0.25)' : '#0B172B',
                  color: statusFilter === stage ? '#37D5FF' : '#cbd5e1',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                {stage}
              </button>
            ))}
          </div>
        </div>

        {/* Add Application Form */}
        <form onSubmit={handleAddJob} style={{
          background: '#0B172B',
          padding: '22px',
          borderRadius: '14px',
          border: '1px solid rgba(55, 213, 255, 0.16)',
          marginBottom: '24px'
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px', marginBottom: '14px' }}>
            <div>
              <label>Company *</label>
              <input type="text" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="e.g. Google / Razorpay" required />
            </div>
            <div>
              <label>Role Title *</label>
              <input type="text" value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. Full Stack Engineer" required />
            </div>
            <div>
              <label>Stage</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="Wishlist">Wishlist</option>
                <option value="Applied">Applied</option>
                <option value="Interviewing">Interviewing</option>
                <option value="Offer">Offer</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
            <div>
              <label>Compensation / CTC</label>
              <input type="text" value={salary} onChange={(e) => setSalary(e.target.value)} placeholder="e.g. 18 LPA / $120k" />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px', alignItems: 'end' }}>
            <div>
              <label>Job Posting Link (Optional)</label>
              <input type="url" value={jobUrl} onChange={(e) => setJobUrl(e.target.value)} placeholder="https://careers.company.com/..." />
            </div>
            <div>
              <label>Notes / Next Step</label>
              <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Referral sent, DSA round Friday" />
            </div>
            <button type="submit" disabled={addingJob} className="btn" style={{ height: '48px', borderRadius: '10px' }}>
              {addingJob ? 'Saving...' : '+ Add Application'}
            </button>
          </div>
        </form>

        {/* Applications List */}
        {loading ? (
          <p style={{ color: '#94a3b8' }}>Loading career pipeline...</p>
        ) : visibleJobs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '32px', background: '#0B172B', borderRadius: '14px', color: '#94a3b8' }}>
            No applications in this stage yet. Add your first target company above!
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {visibleJobs.map(job => {
              const meta = STATUS_META[job.status] || STATUS_META.Applied;
              return (
                <div key={job.id} style={{
                  background: '#0B172B',
                  padding: '18px 20px',
                  borderRadius: '12px',
                  border: '1px solid rgba(55, 213, 255, 0.14)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '15px'
                }}>
                  <div style={{ flex: '1 1 280px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: '1.08rem', color: '#ffffff' }}>{job.role}</strong>
                      <span style={{ color: '#37D5FF', fontWeight: 700 }}>@ {job.company}</span>
                      {job.salary && (
                        <span style={{ fontSize: '0.8rem', background: 'rgba(16, 185, 129, 0.15)', color: '#34d399', padding: '2px 10px', borderRadius: '12px', fontWeight: 600 }}>
                          {job.salary}
                        </span>
                      )}
                    </div>
                    {(job.notes || job.job_url) && (
                      <div style={{ fontSize: '0.86rem', color: '#94a3b8', marginTop: '6px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                        {job.notes && <span>📝 {job.notes}</span>}
                        {job.job_url && (
                          <a href={job.job_url} target="_blank" rel="noreferrer" style={{ color: '#60a5fa' }}>
                            🔗 View JD
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <select
                      value={job.status}
                      onChange={(e) => handleStatusChange(job.id, e.target.value)}
                      style={{
                        width: '150px',
                        height: '38px',
                        padding: '6px 32px 6px 12px',
                        fontSize: '0.85rem',
                        fontWeight: 700,
                        backgroundColor: meta.bg,
                        color: meta.color,
                        borderColor: meta.border
                      }}
                    >
                      <option value="Wishlist">Wishlist</option>
                      <option value="Applied">Applied</option>
                      <option value="Interviewing">Interviewing</option>
                      <option value="Offer">Offer</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => handleDeleteJob(job.id)}
                      title="Delete application"
                      style={{
                        background: 'rgba(239, 68, 68, 0.15)',
                        color: '#f87171',
                        border: '1px solid rgba(239, 68, 68, 0.3)',
                        borderRadius: '8px',
                        height: '38px',
                        padding: '0 12px',
                        cursor: 'pointer',
                        fontWeight: 700
                      }}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Activity Split: ATS Scans & Interviews */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '25px' }}>
        <div className="dark-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.2rem', color: '#60a5fa', margin: 0 }}>🔍 Recent ATS Scans</h3>
            <Link to="/ats-resume" style={{ fontSize: '0.85rem', color: '#37D5FF', fontWeight: 700 }}>Open Scanner →</Link>
          </div>
          {(summary?.recentAtsScans || []).length === 0 ? (
            <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>No scans recorded yet. Run your first resume check!</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {summary.recentAtsScans.map((s, idx) => (
                <div key={idx} style={{ background: '#0B172B', padding: '12px 16px', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 700, color: '#f8fafc', fontSize: '0.92rem' }}>{s.target_role || s.targetRole || 'Software Developer'}</div>
                    <div style={{ fontSize: '0.78rem', color: '#849BB8' }}>{s.feedback_level || s.level || 'Evaluated'}</div>
                  </div>
                  <span style={{ fontWeight: 800, fontSize: '1.15rem', color: s.score >= 80 ? '#34d399' : s.score >= 60 ? '#fbbf24' : '#f87171' }}>
                    {s.score}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="dark-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.2rem', color: '#34d399', margin: 0 }}>🎙️ Recent Mock Interviews</h3>
            <Link to="/mock-interview" style={{ fontSize: '0.85rem', color: '#34d399', fontWeight: 700 }}>Practice Now →</Link>
          </div>
          {(summary?.recentInterviews || []).length === 0 ? (
            <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>No mock rounds completed yet. Launch a voice interview!</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {summary.recentInterviews.map((iv, idx) => (
                <div key={idx} style={{ background: '#0B172B', padding: '12px 16px', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 700, color: '#f8fafc', fontSize: '0.92rem', textTransform: 'uppercase' }}>{iv.domain || 'fullstack'} Track</div>
                    <div style={{ fontSize: '0.78rem', color: '#849BB8' }}>{iv.total_questions || 3} question(s)</div>
                  </div>
                  <span style={{ fontWeight: 800, fontSize: '1.15rem', color: iv.score >= 75 ? '#34d399' : '#fbbf24' }}>
                    {iv.score || iv.overallScore}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
