import { getDB, memoryStore } from '../config/db.js';
import { getAiEngineStatus } from '../services/aiService.js';

/**
 * Aggregated Career Analytics Summary for Dashboard
 */
export const getDashboardSummary = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { pool, isConnected } = getDB();

    let resumes = [];
    let atsScans = [];
    let interviews = [];
    let messages = [];
    let selfIntros = [];
    let jobs = [];

    if (isConnected && pool) {
      const [rRows] = await pool.query('SELECT id, title, created_at, updated_at FROM resumes WHERE user_id = ? ORDER BY updated_at DESC LIMIT 10', [userId]);
      const [aRows] = await pool.query(
        req.user?.id
          ? 'SELECT id, score, target_role, feedback_level, created_at FROM ats_scans WHERE user_id = ? ORDER BY created_at DESC LIMIT 10'
          : 'SELECT id, score, target_role, feedback_level, created_at FROM ats_scans ORDER BY created_at DESC LIMIT 10',
        req.user?.id ? [userId] : []
      );
      const [iRows] = await pool.query('SELECT id, domain, total_questions, score, completed_at FROM interview_sessions WHERE user_id = ? ORDER BY completed_at DESC LIMIT 10', [userId]);
      const [mRows] = await pool.query('SELECT * FROM portfolio_messages ORDER BY created_at DESC LIMIT 10');
      const [sRows] = await pool.query('SELECT id, title, role_title, created_at FROM self_intros WHERE user_id = ? ORDER BY created_at DESC LIMIT 10', [userId]);
      const [jRows] = await pool.query('SELECT * FROM job_applications WHERE user_id = ? ORDER BY updated_at DESC', [userId]);

      resumes = rRows;
      atsScans = aRows;
      interviews = iRows;
      messages = mRows;
      selfIntros = sRows;
      jobs = jRows;
    } else {
      resumes = memoryStore.resumes.filter(r => r.user_id === userId);
      atsScans = memoryStore.ats_scans.slice(-10).reverse();
      interviews = memoryStore.interview_sessions.filter(s => s.user_id === userId).slice(-10).reverse();
      messages = memoryStore.portfolio_messages.slice(0, 10);
      selfIntros = memoryStore.self_intros.filter(p => p.user_id === userId);
      jobs = memoryStore.job_applications.filter(j => j.user_id === userId);
    }

    const bestAtsScore = atsScans.length > 0 ? Math.max(...atsScans.map(s => Number(s.score) || 0)) : 0;
    const avgInterviewScore = interviews.length > 0
      ? Math.round(interviews.reduce((sum, s) => sum + (Number(s.score) || 0), 0) / interviews.length)
      : 0;

    return res.json({
      success: true,
      aiEngine: getAiEngineStatus(),
      databaseMode: isConnected ? 'MySQL' : 'In-Memory Resilient Store',
      stats: {
        savedResumes: resumes.length,
        atsScansCount: atsScans.length,
        bestAtsScore,
        interviewsCount: interviews.length,
        avgInterviewScore,
        savedPitchesCount: selfIntros.length,
        inboxTotal: messages.length,
        inboxUnread: messages.filter(m => !m.is_read).length,
        jobsTotal: jobs.length,
        jobsInterviewing: jobs.filter(j => j.status === 'Interviewing').length,
        jobsOffers: jobs.filter(j => j.status === 'Offer').length
      },
      recentAtsScans: atsScans.slice(0, 5),
      recentInterviews: interviews.slice(0, 5),
      savedResumes: resumes.slice(0, 5),
      jobs
    });
  } catch (err) {
    console.error('Dashboard Summary Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to load career dashboard summary.' });
  }
};

/**
 * Job Application Tracker CRUD
 */
export const getJobs = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { pool, isConnected } = getDB();

    if (isConnected && pool) {
      const [rows] = await pool.query('SELECT * FROM job_applications WHERE user_id = ? ORDER BY updated_at DESC', [userId]);
      return res.json({ success: true, jobs: rows });
    } else {
      const list = memoryStore.job_applications.filter(j => j.user_id === userId);
      return res.json({ success: true, jobs: list });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load job applications.' });
  }
};

export const createJob = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { company, role, status, salary, jobUrl, notes } = req.body;

    if (!company || !role) {
      return res.status(400).json({ success: false, message: 'Company and role are required.' });
    }

    const { pool, isConnected } = getDB();
    const jobStatus = status || 'Applied';

    if (isConnected && pool) {
      const [result] = await pool.query(
        'INSERT INTO job_applications (user_id, company, role, status, salary, job_url, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [userId, company.trim(), role.trim(), jobStatus, salary || '', jobUrl || '', notes || '']
      );
      const [rows] = await pool.query('SELECT * FROM job_applications WHERE id = ?', [result.insertId]);
      return res.status(201).json({ success: true, job: rows[0] });
    } else {
      const job = {
        id: Date.now(),
        user_id: userId,
        company: company.trim(),
        role: role.trim(),
        status: jobStatus,
        salary: salary || '',
        job_url: jobUrl || '',
        notes: notes || '',
        applied_at: new Date(),
        updated_at: new Date()
      };
      memoryStore.job_applications.unshift(job);
      return res.status(201).json({ success: true, job });
    }
  } catch (err) {
    console.error('Create Job Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to save job application.' });
  }
};

export const updateJobStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;
    const { pool, isConnected } = getDB();

    if (isConnected && pool) {
      await pool.query(
        'UPDATE job_applications SET status = COALESCE(?, status), notes = COALESCE(?, notes) WHERE id = ?',
        [status || null, notes !== undefined ? notes : null, id]
      );
    } else {
      const job = memoryStore.job_applications.find(j => String(j.id) === String(id));
      if (job) {
        if (status) job.status = status;
        if (notes !== undefined) job.notes = notes;
        job.updated_at = new Date();
      }
    }
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to update job status.' });
  }
};

export const deleteJob = async (req, res) => {
  try {
    const { id } = req.params;
    const { pool, isConnected } = getDB();

    if (isConnected && pool) {
      await pool.query('DELETE FROM job_applications WHERE id = ?', [id]);
    } else {
      memoryStore.job_applications = memoryStore.job_applications.filter(j => String(j.id) !== String(id));
    }
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to delete job application.' });
  }
};
