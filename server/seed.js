const snippets = require('./data.js');
const pool = require('./config/db');
require('dotenv').config();
const seedData = async () => {
    try {
        console.log('Starting Seed with 100+ snippets...');
        for (const s of snippets) {
            await pool.query(
                'INSERT INTO snippets (title, language, code_block, tags, is_public) VALUES ($1, $2, $3, $4, $5)',
                [s.title, s.language, s.code, JSON.stringify(s.tags), true]
            );
        }
        console.log('Success! Your database is now a knowledge hub.');
        process.exit();
    } catch (err) {
        console.error('Seed Failed:', err);
        process.exit(1);
    }
};

seedData();