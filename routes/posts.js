// routes/posts.js
 
const express = require('express');
const router = express.Router();
const pool = require('../db');
 
// GET /posts — Show all blog posts (public page)
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT posts.id, posts.title, posts.content, posts.created_at,
              users.username AS author
       FROM posts
       JOIN users ON posts.author_id = users.id
       ORDER BY posts.created_at DESC`
    );
    res.render('posts', { posts: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error loading posts');
  }
});
 
// GET /posts/:id — View single post
router.get('/:id', async (req, res) => {
  try {
    const postId = req.params.id;
    const result = await pool.query(
      `SELECT posts.*, users.username AS author
       FROM posts
       JOIN users ON posts.author_id = users.id
       WHERE posts.id = $1`,
      [postId]
    );
 
    if (result.rows.length === 0) {
      return res.status(404).send('Post not found');
    }
 
    res.render('post', { post: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error loading post');
  }
});
 
module.exports = router;
