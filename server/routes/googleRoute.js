const express = require('express');
const router = express.Router();
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
require('dotenv').config();
passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: 'http://localhost:5000/api/auth/google/callback'
},async (accessToken, refreshToken, profile, done) => {
  try {
    const googleId = profile.id;
    const username = profile.displayName.replace(/\s+/g, '').toLowerCase();
    let user = await pool.query(
      "SELECT * FROM users WHERE github_id = $1 AND provider = 'google'",
      [googleId]
    );

    if (user.rows.length === 0) {
      const randomSuffix = Math.floor(Math.random() * 1000);
      const safeUsername = `${username}${randomSuffix}`;
      user = await pool.query(
        "INSERT INTO users (username, github_id, password, provider) VALUES ($1, $2, $3, 'google') RETURNING *",
        [safeUsername, googleId, 'oauth_account']
      );
    }

    return done(null, user.rows[0]);
  } catch (err) {
    console.error('Google strategy error:', err.message);
    return done(err, null);
  }
}
));
router.get('/', passport.authenticate('google', { scope: ['profile', 'email'], session: false }));

router.get('/callback', passport.authenticate('google', { session: false, failureRedirect: 'http://localhost:5173?error=google_failed' }),
  (req, res) => {
    const token = jwt.sign({ id: req.user.id }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.redirect(`http://localhost:5173?token=${token}&username=${req.user.username}`);
  }
);
passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((user, done) => done(null, user));
module.exports = router;