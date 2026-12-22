const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const topicsRoutes = require('./routes/topicsRoutes');
const postsRoutes = require('./routes/postsRoutes');
const commentsRoutes = require('./routes/commentsRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', app: 'Bahas Kampus API' });
});

app.use('/api/auth', authRoutes);
app.use('/api/topics', topicsRoutes);
app.use('/api/posts', postsRoutes);
app.use('/api/comments', commentsRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;