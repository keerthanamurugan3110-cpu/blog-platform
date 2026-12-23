
const express = require('express');
const db = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// GET COMMENTS FOR A POST
router.get('/:postId', async (req, res) => {
    try {
        const postId = req.params.postId;

        const [comments] = await db.query(
            `SELECT 
                comments.id,
                comments.post_id,
                comments.user_id,
                comments.content,
                comments.created_at,
                users.name AS author
             FROM comments
             JOIN users ON comments.user_id = users.id
             WHERE comments.post_id = ?
             ORDER BY comments.id ASC`,
            [postId]
        );

        res.status(200).json({
            success: true,
            comments: comments
        });

    } catch (error) {
        console.error('FETCH COMMENTS ERROR:', error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


// ADD COMMENT TO A POST
router.post('/:postId', authMiddleware, async (req, res) => {
    try {
        const postId = req.params.postId;
        const { content } = req.body;

        if (!content || !content.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Comment cannot be empty.'
            });
        }

        // Check whether the post exists
        const [posts] = await db.query(
            'SELECT id FROM posts WHERE id = ?',
            [postId]
        );

        if (posts.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Post not found.'
            });
        }

        // Insert comment
        const [result] = await db.query(
            `INSERT INTO comments (post_id, user_id, content)
             VALUES (?, ?, ?)`,
            [postId, req.user.id, content.trim()]
        );

        res.status(201).json({
            success: true,
            message: 'Comment added successfully!',
            commentId: result.insertId
        });

    } catch (error) {
        console.error('ADD COMMENT ERROR:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to add comment.'
        });
    }
});

module.exports = router;
