// routes/admin.js
 
const express = require('express');
const router = express.Router();
const pool = require('../db');
const { requireAdmin } = require('../middleware/auth');
 
// Protect all admin routes
router.use(requireAdmin);
 
// GET /admin — Admin dashboard overview
router.get('/', async (req, res) => {
  try {
    const usersResult = await pool.query(
      'SELECT id, username, email, role, created_at FROM users ORDER BY id ASC'
    );
    const postsResult = await pool.query(
      `SELECT posts.id, posts.title, posts.created_at,
              users.username AS author
       FROM posts
       JOIN users ON posts.author_id = users.id
       ORDER BY posts.created_at DESC`
    );
    res.render('admin', {
      users: usersResult.rows,
      posts: postsResult.rows
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error loading admin dashboard');
  }
});
 
// POST /admin/delete-post/:id — Admin delete any post
router.post('/delete-post/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM posts WHERE id = $1', [req.params.id]);
    res.redirect('/admin');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error deleting post');
  }
});
 
// POST /admin/promote/:id — Promote user to admin
router.post('/promote/:id', async (req, res) => {
  try {
    await pool.query(
      'UPDATE users SET role = $1 WHERE id = $2',
      ['admin', req.params.id]
    );
    res.redirect('/admin');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error updating role');
  }
});
 
// POST /admin/demote/:id — Demote admin to user
router.post('/demote/:id', async (req, res) => {
  try {
    await pool.query(
      'UPDATE users SET role = $1 WHERE id = $2',
      ['user', req.params.id]
    );
    res.redirect('/admin');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error updating role');
  }
});
 
module.exports = router;
 
