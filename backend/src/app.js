const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const topicsRoutes = require('./routes/topicsRoutes');
const postsRoutes = require('./routes/postsRoutes');
const commentsRoutes = require('./routes/commentsRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const corsOptions = {
  origin(origin, callback) {
    if (!origin) return callback(null, true);

    if (allowedOrigins.length === 0) {
      const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
      return callback(null, isLocal);
    }

    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    const err = new Error(`Origin ${origin} tidak diizinkan oleh CORS.`);
    err.status = 403;
    return callback(err);
  },
  credentials: true,
};

app.use(cors(corsOptions));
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