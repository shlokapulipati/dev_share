const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
};

router.get('/public/search', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.json([]);
    const result = await pool.query(
      `SELECT snippets.*, users.username 
       FROM snippets 
       LEFT JOIN users ON snippets.user_id = users.id
       WHERE snippets.is_public = true
       AND (
         snippets.title ILIKE $1 OR
         snippets.language ILIKE $1 OR
         snippets.code_block ILIKE $1 OR
         snippets.tags::text ILIKE $1
       )
       ORDER BY snippets.created_at DESC`,
      [`%${q}%`]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Public search error:', err.message);
    res.status(500).json({ message: err.message });
  }
});

router.get('/public', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT snippets.*, users.username 
       FROM snippets 
       LEFT JOIN users ON snippets.user_id = users.id
       WHERE snippets.is_public = true 
       ORDER BY snippets.created_at DESC 
       LIMIT 20`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/mine', verifyToken, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM snippets WHERE user_id = $1 ORDER BY created_at DESC",
      [req.userId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/search', verifyToken, async (req, res) => {
  try {
    const { q } = req.query;
    const result = await pool.query(
      `SELECT * FROM snippets 
       WHERE user_id = $1 
       AND (
         title ILIKE $2 OR 
         language ILIKE $2 OR
         code_block ILIKE $2 OR
         tags::text ILIKE $2
       )
       ORDER BY created_at DESC`,
      [req.userId, `%${q}%`]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', verifyToken, async (req, res) => {
  try {
    const { title, language, code_block, tags, is_public } = req.body;
    const result = await pool.query(
      "INSERT INTO snippets (title, language, code_block, tags, is_public, user_id) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *",
      [title, language, code_block, tags, is_public ?? true, req.userId]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch('/:id/toggle-public', verifyToken, async (req, res) => {
  try {
    const result = await pool.query(
      "UPDATE snippets SET is_public = NOT is_public WHERE id = $1 AND user_id = $2 RETURNING *",
      [req.params.id, req.userId]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', verifyToken, async (req, res) => {
  try {
    await pool.query(
      "DELETE FROM snippets WHERE id = $1 AND user_id = $2",
      [req.params.id, req.userId]
    );
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;