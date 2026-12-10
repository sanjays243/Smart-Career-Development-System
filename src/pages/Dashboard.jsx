import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Briefcase,
  FileSearch,
  Mic,
  Inbox,
  TrendingUp,
  Plus,
  ExternalLink,
  Trash2,
  ArrowRight
} from 'lucide-react';

const STATUS_BADGE = {
  Wishlist: { bg: 'rgba(148, 163, 184, 0.14)', color: '#CBD5E1', border: 'rgba(148, 163, 184, 0.28)' },
  Applied: { bg: 'rgba(37, 99, 235, 0.18)', color: '#38BDF8', border: 'rgba(56, 189, 248, 0.35)' },
  Interviewing: { bg: 'rgba(56, 189, 248, 0.22)', color: '#F8FAFC', border: 'rgba(56, 189, 248, 0.45)' },
  Offer: { bg: 'rgba(37, 99, 235, 0.3)', color: '#F8FAFC', border: 'rgba(56, 189, 248, 0.6)' },
  Rejected: { bg: 'rgba(15, 29, 50, 0.9)', color: '#94A3B8', border: 'rgba(148, 163, 184, 0.22)' }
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
      const cachedJobs = JSON.parse(localStorage.getItem('sc_jobs_cache') || '[]');
      const localAts = JSON.parse(localStorage.getItem('sc_ats_history') || '[]');
      const localInterviews = JSON.parse(localStorage.getItem('sc_interview_history') || '[]');
      const bestAts = localAts.length > 0 ? Math.max(...localAts.map(x => Number(x.score) || 0)) : 0;
      const avgInt = localInterviews.length > 0
        ? Math.round(localInterviews.reduce((s, x) => s + (Number(x.overallScore || x.score) || 0), 0) / localInterviews.length)
        : 0;

      setJobs(cachedJobs);
      setSummary({
        aiEngine: { provider: 'Built-in NLP Engine', geminiConfigured: false },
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

  const kpiCards = [
    { label: 'Overall Readiness', value: `${readinessScore}%`, sub: 'Combined ATS, Interview & Activity', Icon: TrendingUp },
    { label: 'Best ATS Score', value: `${stats.bestAtsScore || 0}%`, sub: `${stats.atsScansCount || 0} scan(s) completed`, Icon: FileSearch },
    { label: 'Avg Interview Score', value: `${stats.avgInterviewScore || 0}%`, sub: `${stats.interviewsCount || 0} session(s) evaluated`, Icon: Mic },
    { label: 'Active Applications', value: jobs.length, sub: `${jobs.filter(j => j.status === 'Interviewing').length} interviewing • ${jobs.filter(j => j.status === 'Offer').length} offer(s)`, Icon: Briefcase },
    { label: 'Recruiter Inbox', value: stats.inboxTotal || 0, sub: `${stats.inboxUnread || 0} unread message(s)`, Icon: Inbox }
  ];

  return (
    <div style={{ padding: '40px 5%', maxWidth: '1280px', margin: '0 auto', color: '#F8FAFC' }}>
      {/* Unified Professional Header */}
      <div className="pro-banner">
        <div className="pro-badge">
          <BarChart3 size={15} />
          <span>Career Command Center • {summary?.aiEngine?.geminiConfigured ? 'Gemini LLM Active' : 'NLP Engine Active'}</span>
        </div>
        <h1 style={{ fontSize: '2.45rem', marginBottom: '12px', fontWeight: 800 }}>
          Career Analytics & Job Application Tracker
        </h1>
        <p style={{ fontSize: '1.05rem', color: '#CBD5E1', maxWidth: '740px', margin: '0 auto', lineHeight: '1.65' }}>
          Monitor ATS readiness, mock interview scores, portfolio inquiries, and your active job application pipeline in one place.
        </p>
      </div>

      {/* KPI Metrics Grid - Unified 4-Color System */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(215px, 1fr))', gap: '18px', marginBottom: '32px' }}>
        {kpiCards.map(({ label, value, sub, Icon }) => (
          <div key={label} className="dark-card" style={{ padding: '22px', borderTop: '3px solid #2563EB' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.78rem', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>{label}</span>
              <Icon size={16} color="#38BDF8" />
            </div>
            <div style={{ fontSize: '2.25rem', fontWeight: 800, color: '#38BDF8', marginTop: '8px' }}>{value}</div>
            <div style={{ fontSize: '0.82rem', color: '#CBD5E1', marginTop: '4px' }}>{sub}</div>
          </div>
        ))}
      </div>

      {/* Job Application Tracker */}
      <div className="dark-card" style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '22px' }}>
          <div>
            <h2 style={{ fontSize: '1.4rem', color: '#F8FAFC', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Briefcase size={19} color="#38BDF8" />
              <span>Job Application Pipeline</span>
            </h2>
            <p style={{ color: '#94A3B8', fontSize: '0.9rem', margin: '4px 0 0' }}>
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
                  borderRadius: '8px',
                  border: statusFilter === stage ? '1px solid #38BDF8' : '1px solid rgba(148, 163, 184, 0.24)',
                  background: statusFilter === stage ? 'rgba(37, 99, 235, 0.22)' : '#0B172B',
                  color: statusFilter === stage ? '#38BDF8' : '#CBD5E1',
                  fontSize: '0.82rem',
                  fontWeight: 600,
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
          padding: '20px',
          borderRadius: '12px',
          border: '1px solid rgba(148, 163, 184, 0.18)',
          marginBottom: '22px'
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
              <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Referral sent, technical round Friday" />
            </div>
            <button type="submit" disabled={addingJob} className="btn" style={{ height: '48px' }}>
              <Plus size={16} />
              <span>{addingJob ? 'Saving...' : 'Add Application'}</span>
            </button>
          </div>
        </form>

        {/* Applications List */}
        {loading ? (
          <p style={{ color: '#94A3B8' }}>Loading career pipeline...</p>
        ) : visibleJobs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '28px', background: '#0B172B', borderRadius: '12px', color: '#94A3B8', border: '1px solid rgba(148, 163, 184, 0.14)' }}>
            No applications in this stage yet. Add your first target company above.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {visibleJobs.map(job => {
              const meta = STATUS_BADGE[job.status] || STATUS_BADGE.Applied;
              return (
                <div key={job.id} style={{
                  background: '#0B172B',
                  padding: '16px 20px',
                  borderRadius: '12px',
                  border: '1px solid rgba(148, 163, 184, 0.16)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '14px'
                }}>
                  <div style={{ flex: '1 1 280px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: '1.04rem', color: '#F8FAFC' }}>{job.role}</strong>
                      <span style={{ color: '#38BDF8', fontWeight: 700 }}>@ {job.company}</span>
                      {job.salary && (
                        <span style={{ fontSize: '0.8rem', background: 'rgba(37, 99, 235, 0.16)', color: '#CBD5E1', padding: '2px 10px', borderRadius: '8px', fontWeight: 600 }}>
                          {job.salary}
                        </span>
                      )}
                    </div>
                    {(job.notes || job.job_url) && (
                      <div style={{ fontSize: '0.86rem', color: '#94A3B8', marginTop: '6px', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
                        {job.notes && <span>{job.notes}</span>}
                        {job.job_url && (
                          <a href={job.job_url} target="_blank" rel="noreferrer" style={{ color: '#38BDF8', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <span>View JD</span>
                            <ExternalLink size={13} />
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
                        width: '148px',
                        height: '38px',
                        padding: '6px 32px 6px 12px',
                        fontSize: '0.84rem',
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
                      className="btn btn-secondary"
                      style={{ height: '38px', padding: '0 10px' }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Activity Split: ATS Scans & Interviews */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '24px' }}>
        <div className="dark-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.15rem', color: '#F8FAFC', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileSearch size={18} color="#38BDF8" /> Recent ATS Scans
            </h3>
            <Link to="/ats-resume" style={{ fontSize: '0.85rem', color: '#38BDF8', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <span>Open Scanner</span>
              <ArrowRight size={14} />
            </Link>
          </div>
          {(summary?.recentAtsScans || []).length === 0 ? (
            <p style={{ color: '#94A3B8', fontSize: '0.9rem' }}>No scans recorded yet. Run your first resume check.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {summary.recentAtsScans.map((s, idx) => (
                <div key={idx} style={{ background: '#0B172B', padding: '12px 16px', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid rgba(148, 163, 184, 0.14)' }}>
                  <div>
                    <div style={{ fontWeight: 700, color: '#F8FAFC', fontSize: '0.92rem' }}>{s.target_role || s.targetRole || 'Software Developer'}</div>
                    <div style={{ fontSize: '0.78rem', color: '#94A3B8' }}>{s.feedback_level || s.level || 'Evaluated'}</div>
                  </div>
                  <span style={{ fontWeight: 800, fontSize: '1.15rem', color: '#38BDF8' }}>
                    {s.score}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="dark-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.15rem', color: '#F8FAFC', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Mic size={18} color="#38BDF8" /> Recent Mock Interviews
            </h3>
            <Link to="/mock-interview" style={{ fontSize: '0.85rem', color: '#38BDF8', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <span>Practice Now</span>
              <ArrowRight size={14} />
            </Link>
          </div>
          {(summary?.recentInterviews || []).length === 0 ? (
            <p style={{ color: '#94A3B8', fontSize: '0.9rem' }}>No mock rounds completed yet. Launch a voice interview.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {summary.recentInterviews.map((iv, idx) => (
                <div key={idx} style={{ background: '#0B172B', padding: '12px 16px', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid rgba(148, 163, 184, 0.14)' }}>
                  <div>
                    <div style={{ fontWeight: 700, color: '#F8FAFC', fontSize: '0.92rem', textTransform: 'uppercase' }}>{iv.domain || 'fullstack'} Track</div>
                    <div style={{ fontSize: '0.78rem', color: '#94A3B8' }}>{iv.total_questions || 3} question(s)</div>
                  </div>
                  <span style={{ fontWeight: 800, fontSize: '1.15rem', color: '#38BDF8' }}>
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
