// routes/dashboard.js
 
const express = require('express');
const router = express.Router();
const pool = require('../db');
const { requireLogin } = require('../middleware/auth');
 
// Protect all dashboard routes
router.use(requireLogin);
 
// GET /dashboard — Show user's own posts
router.get('/', async (req, res) => {
  try {
    const userId = req.session.user.id;
    const result = await pool.query(
      'SELECT * FROM posts WHERE author_id = $1 ORDER BY created_at DESC',
      [userId]
    );
    res.render('dashboard', { posts: result.rows, error: null, success: null });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error loading dashboard');
  }
});
 
// POST /dashboard/create — Create a new blog post
router.post('/create', async (req, res) => {
  const { title, content } = req.body;
  const userId = req.session.user.id;
 
  if (!title || !content) {
    const result = await pool.query(
      'SELECT * FROM posts WHERE author_id = $1 ORDER BY created_at DESC',
      [userId]
    );
    return res.render('dashboard', {
      posts: result.rows,
      error: 'Title and content are required.',
      success: null
    });
  }
 
  try {
    await pool.query(
      'INSERT INTO posts (title, content, author_id) VALUES ($1, $2, $3)',
      [title, content, userId]
    );
    res.redirect('/dashboard');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error creating post');
  }
});
 
// GET /dashboard/edit/:id — Show edit form
router.get('/edit/:id', async (req, res) => {
  try {
    const postId = req.params.id;
    const userId = req.session.user.id;
 
    // Verify the post belongs to this user
    const result = await pool.query(
      'SELECT * FROM posts WHERE id = $1 AND author_id = $2',
      [postId, userId]
    );
 
    if (result.rows.length === 0) {
      return res.status(403).send('Access denied or post not found');
    }
 
    res.render('edit-post', { post: result.rows[0], error: null });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error loading post for editing');
  }
});
 
// POST /dashboard/edit/:id — Update the post
router.post('/edit/:id', async (req, res) => {
  const { title, content } = req.body;
  const postId = req.params.id;
  const userId = req.session.user.id;
 
  if (!title || !content) {
    return res.render('edit-post', {
      post: { id: postId, title, content },
      error: 'Title and content are required.'
    });
  }
 
  try {
    await pool.query(
      'UPDATE posts SET title = $1, content = $2 WHERE id = $3 AND author_id = $4',
      [title, content, postId, userId]
    );
    res.redirect('/dashboard');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error updating post');
  }
});
 
// POST /dashboard/delete/:id — Delete a post
router.post('/delete/:id', async (req, res) => {
  const postId = req.params.id;
  const userId = req.session.user.id;
 
  try {
    // Only delete if the post belongs to this user
    await pool.query(
      'DELETE FROM posts WHERE id = $1 AND author_id = $2',
      [postId, userId]
    );
    res.redirect('/dashboard');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error deleting post');
  }
});
 
module.exports = router;
