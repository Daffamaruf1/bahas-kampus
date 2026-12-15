const express = require('express');
const router = express.Router();
const { deleteComment } = require('../controllers/commentsController');
const { validateIdParam } = require('../middleware/validate');

router.delete('/:id', validateIdParam('id'), deleteComment);

module.exports = router;