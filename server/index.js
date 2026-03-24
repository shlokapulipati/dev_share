const express = require('express');
const cors = require('cors');
const session = require('express-session');
const passport = require('passport');
const pool = require('./config/db');
require('dotenv').config();
const app = express();
const PORT = process.env.PORT || 5000;
app.use(session({
  secret: process.env.JWT_SECRET,
  resave: false,
  saveUninitialized: false
}));
app.use(passport.initialize());
app.use(passport.session());
const aiRoute=require('./routes/aiRoutes');
const snippetsRoute = require('./routes/snippets');
const authRoute = require('./routes/authRoute');
const dbRoute = require('./routes/db');
const githubRoute = require('./routes/githubRoute');
const googleRoute = require('./routes/googleRoute');
app.use(cors()); 
app.use(express.urlencoded({extended:false}));
app.use(express.json());
app.use('/api/ai', aiRoute);
app.use('/api/snippets', snippetsRoute);
app.use('/api/auth', authRoute);
app.use('/api/auth/github', githubRoute);
app.use('/api/status', dbRoute);
app.use('/api/auth/google', googleRoute);
pool.connect((err, client, release) => {
  if (err) {
    return console.error('Error acquiring client:', err.stack);
  }
  console.log('Connected to PostgreSQL: dev_share database is ready!');
  release();
});
app.get('/', (req, res) => {
  res.send('Dev-Share Backend is officially running!');
});
app.listen(PORT, () => {
  console.log(`Server is flying on http://localhost:${PORT}`);
});