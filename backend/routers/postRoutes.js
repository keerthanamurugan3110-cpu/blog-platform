
const express = require('express');
const db = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();


// 1. GET ALL BLOG POSTS
router.get('/', async (req, res) => {
    try {
        const [posts] = await db.query(
            `SELECT posts.*, users.name AS author
             FROM posts
             JOIN users ON posts.user_id = users.id
             ORDER BY posts.id DESC`
        );

        res.status(200).json({
            success: true,
            posts: posts
        });

    } catch (error) {
        console.error('GET POSTS ERROR:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to fetch posts.'
        });
    }
});


// 2. GET SINGLE BLOG POST
router.get('/:id', async (req, res) => {
    try {
        const [posts] = await db.query(
            `SELECT posts.*, users.name AS author
             FROM posts
             JOIN users ON posts.user_id = users.id
             WHERE posts.id = ?`,
            [req.params.id]
        );

        if (posts.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Post not found.'
            });
        }

        res.status(200).json({
            success: true,
            post: posts[0]
        });

    } catch (error) {
        console.error('GET SINGLE POST ERROR:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to fetch post.'
        });
    }
});


// 3. CREATE BLOG POST
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { title, content } = req.body;

        if (!title || !title.trim() || !content || !content.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Title and content are required.'
            });
        }

        const [result] = await db.query(
            `INSERT INTO posts (user_id, title, content)
             VALUES (?, ?, ?)`,
            [req.user.id, title.trim(), content.trim()]
        );

        res.status(201).json({
            success: true,
            message: 'Post created successfully!',
            postId: result.insertId
        });

    } catch (error) {
        console.error('CREATE POST ERROR:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to create post.'
        });
    }
});


// 4. UPDATE BLOG POST
router.put('/:id', authMiddleware, async (req, res) => {
    try {
        const { title, content } = req.body;
        const postId = req.params.id;
        const userId = req.user.id;

        if (!title || !title.trim() || !content || !content.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Title and content are required.'
            });
        }

        const [posts] = await db.query(
            'SELECT id FROM posts WHERE id = ? AND user_id = ?',
            [postId, userId]
        );

        if (posts.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Post not found or you are not authorized to edit it.'
            });
        }

        await db.query(
            `UPDATE posts
             SET title = ?, content = ?
             WHERE id = ? AND user_id = ?`,
            [title.trim(), content.trim(), postId, userId]
        );

        res.status(200).json({
            success: true,
            message: 'Post updated successfully!'
        });

    } catch (error) {
        console.error('UPDATE POST ERROR:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to update post.'
        });
    }
});


// 5. DELETE BLOG POST
router.delete('/:id', authMiddleware, async (req, res) => {
    let connection;

    try {
        const postId = req.params.id;
        const userId = req.user.id;

        connection = await db.getConnection();

        await connection.beginTransaction();

        // Check post ownership
        const [posts] = await connection.query(
            'SELECT id FROM posts WHERE id = ? AND user_id = ?',
            [postId, userId]
        );

        if (posts.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: 'Post not found or you are not authorized to delete it.'
            });
        }

        // Delete comments belonging to this post
        await connection.query(
            'DELETE FROM comments WHERE post_id = ?',
            [postId]
        );

        // Delete the blog post
        await connection.query(
            'DELETE FROM posts WHERE id = ? AND user_id = ?',
            [postId, userId]
        );

        await connection.commit();

        res.status(200).json({
            success: true,
            message: 'Post and its comments deleted successfully!'
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        console.error('DELETE POST ERROR:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to delete post.'
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
});


module.exports = router;
