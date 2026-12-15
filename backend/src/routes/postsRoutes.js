const express = require('express');
const router = express.Router();
const { getAllPosts, createPost, deletePost } = require('../controllers/postsController');
const { getCommentsByPost, createComment } = require('../controllers/commentsController');
const { validateIdParam, validatePostBody, validateCommentBody } = require('../middleware/validate');

router.get('/', getAllPosts);
router.post('/', validatePostBody, createPost);
router.delete('/:id', validateIdParam('id'), deletePost);

// Endpoint komentar & reply yang terikat pada post tertentu
router.get('/:postId/comments', validateIdParam('postId'), getCommentsByPost);
router.post('/:postId/comments', validateIdParam('postId'), validateCommentBody, createComment);

module.exports = router;