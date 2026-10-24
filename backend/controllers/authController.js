import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getDB, memoryStore } from '../config/db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'smartcareer_jwt_super_secret_key_2026_dev_prod';

export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }

    const { pool, isConnected } = getDB();
    const hashedPassword = await bcrypt.hash(password, 10);

    if (isConnected && pool) {
      // Check existing email
      const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
      if (existing.length > 0) {
        return res.status(409).json({ success: false, message: 'Email is already registered. Please sign in.' });
      }

      const [result] = await pool.query(
        'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
        [name, email, hashedPassword]
      );

      const userId = result.insertId;
      const token = jwt.sign({ id: userId, email, name }, JWT_SECRET, { expiresIn: '7d' });

      return res.status(201).json({
        success: true,
        message: 'User registered successfully!',
        token,
        user: { id: userId, name, email }
      });
    } else {
      // Fallback in-memory
      const existing = memoryStore.users.find(u => u.email === email);
      if (existing) {
        return res.status(409).json({ success: false, message: 'Email is already registered.' });
      }

      const newUser = {
        id: memoryStore.users.length + 1,
        name,
        email,
        password: hashedPassword,
        created_at: new Date()
      };
      memoryStore.users.push(newUser);

      const token = jwt.sign({ id: newUser.id, email, name }, JWT_SECRET, { expiresIn: '7d' });
      return res.status(201).json({
        success: true,
        message: 'User registered successfully (In-Memory mode)!',
        token,
        user: { id: newUser.id, name, email }
      });
    }
  } catch (err) {
    console.error('Registration Error:', err);
    return res.status(500).json({ success: false, message: 'Server error during registration.' });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password.' });
    }

    const { pool, isConnected } = getDB();

    let user = null;
    if (isConnected && pool) {
      const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
      if (rows.length > 0) {
        user = rows[0];
      }
    } else {
      user = memoryStore.users.find(u => u.email === email);
    }

    if (!user) {
      return res.status(400).json({ success: false, message: 'No account found with this email address.' });
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({ success: false, message: 'Incorrect password.' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.json({
      success: true,
      message: 'Login successful!',
      token,
      name: user.name,
      user: { id: user.id, name: user.name, email: user.email }
    });
  } catch (err) {
    console.error('Login Error:', err);
    return res.status(500).json({ success: false, message: 'Server error during login.' });
  }
};

export const getProfile = async (req, res) => {
  try {
    const { pool, isConnected } = getDB();
    if (isConnected && pool) {
      const [rows] = await pool.query('SELECT id, name, email, created_at FROM users WHERE id = ?', [req.user.id]);
      if (rows.length === 0) return res.status(404).json({ success: false, message: 'User not found.' });
      return res.json({ success: true, user: rows[0] });
    } else {
      const u = memoryStore.users.find(x => x.id === req.user.id);
      if (!u) return res.status(404).json({ success: false, message: 'User not found.' });
      return res.json({ success: true, user: { id: u.id, name: u.name, email: u.email, created_at: u.created_at } });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to retrieve profile.' });
  }
};
