const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const pool = require('../db');
 
// ── GET /auth/register — Show register form ───────────────
router.get('/register', (req, res) => {
  res.render('register', { error: null });
});
 
// ── POST /auth/register — Process registration ────────────
router.post('/register', async (req, res) => {
  const { username, email, password } = req.body;
 
  // Basic validation
  if (!username || !email || !password) {
    return res.render('register', { error: 'All fields are required.' });
  }
 
  if (password.length < 6) {
    return res.render('register', { error: 'Password must be at least 6 characters.' });
  }
 
  try {
    // Check if email already exists
    const existing = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    );
 
    if (existing.rows.length > 0) {
      return res.render('register', { error: 'Email is already registered.' });
    }
 
    // Hash the password with bcrypt (10 salt rounds)
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
 
    // Insert new user into the database
    await pool.query(
      'INSERT INTO users (username, email, password) VALUES ($1, $2, $3)',
      [username, email, hashedPassword]
    );
 
    // Redirect to login after successful registration
    res.redirect('/auth/login?registered=true');
 
  } catch (err) {
    console.error('Registration error:', err);
    res.render('register', { error: 'Registration failed. Please try again.' });
  }
});
 
// ── GET /auth/login — Show login form ─────────────────────
router.get('/login', (req, res) => {
  const registered = req.query.registered;
  res.render('login', {
    error: null,
    success: registered ? 'Account created! Please log in.' : null
  });
});
 
// ── POST /auth/login — Process login ──────────────────────
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
 
  if (!email || !password) {
    return res.render('login', { error: 'Please enter email and password.', success: null });
  }
 
  try {
    // Find user by email
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
 
    if (result.rows.length === 0) {
      return res.render('login', { error: 'Invalid email or password.', success: null });
    }
 
    const user = result.rows[0];
 
    // Compare password with stored hash
    const passwordMatch = await bcrypt.compare(password, user.password);
 
    if (!passwordMatch) {
      return res.render('login', { error: 'Invalid email or password.', success: null });
    }
 
    // Save user to session (do NOT store password in session)
    req.session.user = {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role
    };
 
    // Redirect based on role
    if (user.role === 'admin') {
      return res.redirect('/admin');
    }
    res.redirect('/dashboard');
 
  } catch (err) {
    console.error('Login error:', err);
    res.render('login', { error: 'Login failed. Please try again.', success: null });
  }
});
 
// ── GET /auth/logout — Destroy session ────────────────────
router.get('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Logout error:', err);
    }
    res.redirect('/auth/login');
  });
});
 
module.exports = router;