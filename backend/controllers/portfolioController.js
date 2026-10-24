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
