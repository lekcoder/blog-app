// app.js
// Main application entry point
 
const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const path = require('path');
 
// Import route files
const authRoutes = require('./routes/auth');
const postRoutes = require('./routes/posts');
const dashboardRoutes = require('./routes/dashboard');
const adminRoutes = require('./routes/admin');
 
const app = express();
const PORT = 3000;
 
// ── Middleware Setup ──────────────────────────────────────
 
// Set EJS as the view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
 
// Serve static files from the /public folder
app.use(express.static(path.join(__dirname, 'public')));
 
// Parse URL-encoded form data (from HTML forms)
app.use(bodyParser.urlencoded({ extended: true }));
 
// Parse JSON request bodies
app.use(bodyParser.json());
 
// Configure session middleware
app.use(session({
  secret: 'blogapp_secret_key_2025', // Secret key for signing session cookies
  resave: false,                      // Don't save session if nothing changed
  saveUninitialized: false,           // Don't save empty sessions
  cookie: {
    maxAge: 1000 * 60 * 60 * 24       // Session expires after 24 hours
  }
}));
 
// Make session user available in all EJS templates
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  next();
});
 
// ── Routes ───────────────────────────────────────────────
 
// Home route
app.get('/', (req, res) => {
  res.redirect('/posts');
});
 
// Mount route files
app.use('/auth', authRoutes);
app.use('/posts', postRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/admin', adminRoutes);
 
// 404 Handler
app.use((req, res) => {
  res.status(404).send('<h1>404 - Page Not Found</h1><a href="/">Go Home</a>');
});
 
// ── Start Server ─────────────────────────────────────────
 
app.listen(PORT, () => {
  console.log(`Blog app running at http://localhost:${PORT}`);
});
