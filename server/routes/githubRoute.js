const axios = require('axios');
const jwt = require('jsonwebtoken');
const express = require('express');
const cors = require('cors');   
const pool = require('../config/db');
require('dotenv').config();
const router = express.Router();    
router.get('/', (req, res) => {
  const url = `https://github.com/login/oauth/authorize?client_id=${process.env.GITHUB_CLIENT_ID}&redirect_uri=http://localhost:5000/api/auth/github/callback&scope=user:email`;
  res.redirect(url);
});
router.get('/callback', async (req, res) => {
  const { code } = req.query;

  try {
    const tokenResponse = await axios.post('https://github.com/login/oauth/access_token', {
      client_id: process.env.GITHUB_CLIENT_ID,
      client_secret: process.env.GITHUB_CLIENT_SECRET,
      code
    }, { headers: { accept: 'application/json' } });
    const accessToken = tokenResponse.data.access_token;
    const userResponse = await axios.get('https://api.github.com/user', {
      headers: { Authorization: `Bearer ${accessToken}` }
    });

    const { login, id } = userResponse.data;
    let user = await pool.query(
    "SELECT * FROM users WHERE github_id = $1 AND provider = 'github'",
    [id]
    );
    if (user.rows.length === 0) {
    user = await pool.query(
        "INSERT INTO users (username, github_id, password, provider) VALUES ($1, $2, $3, 'github') RETURNING *",
        [login, id, 'oauth_account']
    );
    }
    const token = jwt.sign({ id: user.rows[0].id }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.redirect(`http://localhost:5173?token=${token}&username=${login}`);
  } catch (err) {
  console.error('GitHub OAuth FULL ERROR:', err.response?.data || err.message);
  res.redirect(`http://localhost:5173?error=auth_failed&reason=${err.message}`);
}
});
module.exports = router;