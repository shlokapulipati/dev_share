const express = require('express');
const router = express.Router();
const pool = require('../config/db');
router.get('/db', async (req, res) => {
  try {
    const snippetCount = await pool.query("SELECT COUNT(*) FROM snippets");
    const userCount = await pool.query("SELECT COUNT(*) FROM users");
    
    res.json({
      snippetCount: parseInt(snippetCount.rows[0].count),
      userCount: parseInt(userCount.rows[0].count),
      dbName: 'dev_share',
      port: 5432,
      status: 'Connected'
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Database status unavailable" });
  }
});
module.exports = router;