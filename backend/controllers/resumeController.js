import { getDB, memoryStore } from '../config/db.js';

export const saveResume = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { title, resumeData } = req.body;

    if (!resumeData) {
      return res.status(400).json({ success: false, message: 'Resume data is required.' });
    }

    const resumeTitle = title || `${resumeData.firstname || 'My'} Resume`;
    const { pool, isConnected } = getDB();

    if (isConnected && pool) {
      const [result] = await pool.query(
        'INSERT INTO resumes (user_id, title, resume_data) VALUES (?, ?, ?)',
        [userId, resumeTitle, JSON.stringify(resumeData)]
      );
      return res.status(201).json({
        success: true,
        message: 'Resume saved successfully!',
        resumeId: result.insertId
      });
    } else {
      const newResume = {
        id: memoryStore.resumes.length + 1,
        user_id: userId,
        title: resumeTitle,
        resume_data: resumeData,
        created_at: new Date()
      };
      memoryStore.resumes.push(newResume);
      return res.status(201).json({
        success: true,
        message: 'Resume saved successfully (Memory mode)!',
        resumeId: newResume.id
      });
    }
  } catch (err) {
    console.error('Save Resume Error:', err);
    return res.status(500).json({ success: false, message: 'Server error while saving resume.' });
  }
};

export const getMyResumes = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { pool, isConnected } = getDB();

    if (isConnected && pool) {
      const [rows] = await pool.query(
        'SELECT id, title, resume_data, created_at, updated_at FROM resumes WHERE user_id = ? ORDER BY updated_at DESC',
        [userId]
      );
      return res.json({ success: true, resumes: rows });
    } else {
      const list = memoryStore.resumes.filter(r => r.user_id === userId);
      return res.json({ success: true, resumes: list });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to retrieve resumes.' });
  }
};

export const getResumeById = async (req, res) => {
  try {
    const { id } = req.params;
    const { pool, isConnected } = getDB();

    if (isConnected && pool) {
      const [rows] = await pool.query('SELECT * FROM resumes WHERE id = ?', [id]);
      if (rows.length === 0) return res.status(404).json({ success: false, message: 'Resume not found.' });
      return res.json({ success: true, resume: rows[0] });
    } else {
      const found = memoryStore.resumes.find(r => r.id === parseInt(id));
      if (!found) return res.status(404).json({ success: false, message: 'Resume not found.' });
      return res.json({ success: true, resume: found });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch resume details.' });
  }
};

export const updateResume = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, resumeData } = req.body;
    const { pool, isConnected } = getDB();

    if (isConnected && pool) {
      await pool.query(
        'UPDATE resumes SET title = COALESCE(?, title), resume_data = COALESCE(?, resume_data) WHERE id = ?',
        [title, resumeData ? JSON.stringify(resumeData) : null, id]
      );
      return res.json({ success: true, message: 'Resume updated successfully!' });
    } else {
      const idx = memoryStore.resumes.findIndex(r => r.id === parseInt(id));
      if (idx === -1) return res.status(404).json({ success: false, message: 'Resume not found.' });
      if (title) memoryStore.resumes[idx].title = title;
      if (resumeData) memoryStore.resumes[idx].resume_data = resumeData;
      return res.json({ success: true, message: 'Resume updated successfully!' });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to update resume.' });
  }
};

export const deleteResume = async (req, res) => {
  try {
    const { id } = req.params;
    const { pool, isConnected } = getDB();

    if (isConnected && pool) {
      await pool.query('DELETE FROM resumes WHERE id = ?', [id]);
      return res.json({ success: true, message: 'Resume deleted successfully.' });
    } else {
      memoryStore.resumes = memoryStore.resumes.filter(r => r.id !== parseInt(id));
      return res.json({ success: true, message: 'Resume deleted successfully.' });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to delete resume.' });
  }
};
