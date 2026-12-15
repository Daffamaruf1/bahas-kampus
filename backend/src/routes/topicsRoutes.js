const express = require('express');
const router = express.Router();
const { getAllTopics, createTopic } = require('../controllers/topicsController');
const { validateTopicBody } = require('../middleware/validate');

router.get('/', getAllTopics);
router.post('/', validateTopicBody, createTopic);

module.exports = router;