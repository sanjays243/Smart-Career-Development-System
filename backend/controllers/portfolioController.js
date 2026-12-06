import { getDB, memoryStore } from '../config/db.js';

export const savePortfolio = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { username, templateId, profileData } = req.body;

    if (!profileData) {
      return res.status(400).json({ success: false, message: 'Portfolio profile data is required.' });
    }

    const cleanUsername = (username || profileData.name || 'user')
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '') || `user${userId}`;

    const { pool, isConnected } = getDB();

    if (isConnected && pool) {
      const sql = `
        INSERT INTO portfolios (user_id, username, template_id, portfolio_data)
        VALUES (?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          username = VALUES(username),
          template_id = VALUES(template_id),
          portfolio_data = VALUES(portfolio_data);
      `;
      await pool.query(sql, [userId, cleanUsername, templateId || 'modern', JSON.stringify(profileData)]);
      
      return res.json({
        success: true,
        message: 'Portfolio saved successfully!',
        username: cleanUsername,
        publicUrl: `/portfolio/${cleanUsername}`
      });
    } else {
      const existingIdx = memoryStore.portfolios.findIndex(p => p.user_id === userId);
      const entry = {
        user_id: userId,
        username: cleanUsername,
        template_id: templateId || 'modern',
        portfolio_data: profileData,
        updated_at: new Date()
      };

      if (existingIdx >= 0) {
        memoryStore.portfolios[existingIdx] = entry;
      } else {
        memoryStore.portfolios.push(entry);
      }

      return res.json({
        success: true,
        message: 'Portfolio saved successfully (Memory mode)!',
        username: cleanUsername,
        publicUrl: `/portfolio/${cleanUsername}`
      });
    }
  } catch (err) {
    console.error('Save Portfolio Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to save portfolio.' });
  }
};

export const getMyPortfolio = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { pool, isConnected } = getDB();

    if (isConnected && pool) {
      const [rows] = await pool.query('SELECT * FROM portfolios WHERE user_id = ?', [userId]);
      if (rows.length === 0) return res.json({ success: false, message: 'No portfolio created yet.' });
      return res.json({ success: true, portfolio: rows[0] });
    } else {
      const p = memoryStore.portfolios.find(x => x.user_id === userId);
      if (!p) return res.json({ success: false, message: 'No portfolio created yet.' });
      return res.json({ success: true, portfolio: p });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to retrieve portfolio.' });
  }
};

export const getPublicPortfolio = async (req, res) => {
  try {
    const { username } = req.params;
    const { pool, isConnected } = getDB();

    if (isConnected && pool) {
      const [rows] = await pool.query('SELECT * FROM portfolios WHERE username = ?', [username]);
      if (rows.length === 0) {
        return res.status(404).json({ success: false, message: 'Portfolio not found for this username.' });
      }
      return res.json({ success: true, portfolio: rows[0] });
    } else {
      const p = memoryStore.portfolios.find(x => x.username === username);
      if (!p) return res.status(404).json({ success: false, message: 'Portfolio not found.' });
      return res.json({ success: true, portfolio: p });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch public portfolio.' });
  }
};

/**
 * 1-Click Sync from GitHub Public API
 */
export const syncGitHub = async (req, res) => {
  try {
    const { githubUsername } = req.params;
    if (!githubUsername) {
      return res.status(400).json({ success: false, message: 'GitHub username is required.' });
    }

    const headers = { 'User-Agent': 'SmartCareer-App' };

    // Fetch user profile
    const userRes = await fetch(`https://api.github.com/users/${githubUsername}`, { headers });
    if (!userRes.ok) {
      return res.status(userRes.status).json({ success: false, message: 'GitHub user not found or rate limited.' });
    }
    const userData = await userRes.json();

    // Fetch user public repositories
    const reposRes = await fetch(`https://api.github.com/users/${githubUsername}/repos?sort=updated&per_page=6`, { headers });
    const reposData = reposRes.ok ? await reposRes.json() : [];

    const projects = reposData.map(repo => ({
      title: repo.name.replace(/[-_]/g, ' '),
      description: repo.description || `Open source project developed by ${userData.name || githubUsername}.`,
      tech: repo.language || 'JavaScript',
      link: repo.html_url,
      stars: repo.stargazers_count,
      forks: repo.forks_count
    }));

    // Extract unique languages as skills
    const languages = [...new Set(reposData.map(r => r.language).filter(Boolean))];
    const detectedSkills = languages.length > 0 ? languages.join(', ') : 'JavaScript, Git, Web Development';

    return res.json({
      success: true,
      data: {
        name: userData.name || githubUsername,
        title: userData.bio || 'Software Engineer & Open Source Contributor',
        bio: `${userData.bio || 'Passionate software developer building impactful solutions.'} Based in ${userData.location || 'Remote'}.`,
        avatar: userData.avatar_url,
        github: userData.html_url,
        skills: detectedSkills,
        projects
      }
    });
  } catch (err) {
    console.error('GitHub Sync Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to sync with GitHub API.' });
  }
};

/**
 * Recruiter contact form submission for public portfolios (persisted to Live Inbox)
 */
export const submitContactMessage = async (req, res) => {
  try {
    const { username } = req.params;
    const { recruiterName, recruiterEmail, message } = req.body;

    if (!recruiterEmail || !message) {
      return res.status(400).json({ success: false, message: 'Email and message are required.' });
    }

    const cleanUsername = (username || 'user').toLowerCase().replace(/[^a-z0-9_-]/g, '') || 'user';
    const senderName = recruiterName?.trim() || 'Recruiter';
    const { pool, isConnected } = getDB();

    if (isConnected && pool) {
      const [result] = await pool.query(
        'INSERT INTO portfolio_messages (portfolio_username, recruiter_name, recruiter_email, message) VALUES (?, ?, ?, ?)',
        [cleanUsername, senderName, recruiterEmail.trim(), message.trim()]
      );
      return res.status(201).json({
        success: true,
        id: result.insertId,
        message: `Thank you! Your message has been delivered to ${cleanUsername}'s Live Recruiter Inbox.`
      });
    } else {
      const entry = {
        id: memoryStore.portfolio_messages.length + 1,
        portfolio_username: cleanUsername,
        recruiter_name: senderName,
        recruiter_email: recruiterEmail.trim(),
        message: message.trim(),
        is_read: false,
        created_at: new Date()
      };
      memoryStore.portfolio_messages.unshift(entry);
      return res.status(201).json({
        success: true,
        id: entry.id,
        message: `Thank you! Your message has been delivered to ${cleanUsername}'s Live Recruiter Inbox.`
      });
    }
  } catch (err) {
    console.error('Submit Contact Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to submit contact message.' });
  }
};

/**
 * Retrieve Live Recruiter Inbox messages for candidate
 */
export const getRecruiterMessages = async (req, res) => {
  try {
    const { username } = req.query;
    const userId = req.user?.id || 1;
    const { pool, isConnected } = getDB();

    if (isConnected && pool) {
      let targetUsername = username ? username.toLowerCase().replace(/[^a-z0-9_-]/g, '') : null;
      if (!targetUsername) {
        const [pRows] = await pool.query('SELECT username FROM portfolios WHERE user_id = ? LIMIT 1', [userId]);
        targetUsername = pRows[0]?.username || null;
      }

      const [rows] = targetUsername
        ? await pool.query('SELECT * FROM portfolio_messages WHERE portfolio_username = ? ORDER BY created_at DESC LIMIT 30', [targetUsername])
        : await pool.query('SELECT * FROM portfolio_messages ORDER BY created_at DESC LIMIT 30');

      return res.json({ success: true, messages: rows });
    } else {
      const list = username
        ? memoryStore.portfolio_messages.filter(m => m.portfolio_username === username.toLowerCase())
        : memoryStore.portfolio_messages;
      return res.json({ success: true, messages: list });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load recruiter inbox.' });
  }
};

/**
 * Mark recruiter inbox message as read
 */
export const markMessageRead = async (req, res) => {
  try {
    const { id } = req.params;
    const { pool, isConnected } = getDB();

    if (isConnected && pool) {
      await pool.query('UPDATE portfolio_messages SET is_read = TRUE WHERE id = ?', [id]);
    } else {
      const msg = memoryStore.portfolio_messages.find(m => m.id === parseInt(id));
      if (msg) msg.is_read = true;
    }
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to update message status.' });
  }
};

/**
 * Delete a recruiter inbox message
 */
export const deleteRecruiterMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const { pool, isConnected } = getDB();

    if (isConnected && pool) {
      await pool.query('DELETE FROM portfolio_messages WHERE id = ?', [id]);
    } else {
      memoryStore.portfolio_messages = memoryStore.portfolio_messages.filter(m => m.id !== parseInt(id));
    }
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to delete message.' });
  }
};
