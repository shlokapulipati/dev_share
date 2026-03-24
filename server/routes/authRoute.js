const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const existingUsername = await pool.query(
      "SELECT * FROM users WHERE username = $1", [username]
    );
    if (existingUsername.rows.length > 0) {
      return res.status(400).json({ message: 'Username already taken' });
    }

    const existingEmail = await pool.query(
      "SELECT * FROM users WHERE email = $1", [email]
    );
    if (existingEmail.rows.length > 0) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await pool.query(
      "INSERT INTO users (username, email, password, provider) VALUES ($1, $2, $3, 'local') RETURNING *",
      [username, email, hashedPassword]
    );

    res.json({ message: 'Account created successfully! Please sign in.' });

  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await pool.query(
      "SELECT * FROM users WHERE username = $1 AND provider = 'local'",
      [username]
    );
    if (user.rows.length === 0) {
      return res.status(400).json({ message: 'User not found' });
    }
    const validPassword = await bcrypt.compare(password, user.rows[0].password);
    if (!validPassword) {
      return res.status(400).json({ message: 'Incorrect password' });
    }
    const token = jwt.sign(
      { id: user.rows[0].id },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({ token, username: user.rows[0].username });

  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;