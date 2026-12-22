const pool = require('../config/db');

async function getAllPosts(req, res, next) {
  try {
    const { topicId, search } = req.query;
    const conditions = [];
    const params = [];

    if (topicId && topicId !== 'all') {
      const parsedTopicId = Number(topicId);
      if (!Number.isInteger(parsedTopicId) || parsedTopicId <= 0) {
        return res.status(400).json({ message: 'Parameter topicId tidak valid.' });
      }
      params.push(parsedTopicId);
      conditions.push(`p.topic_id = $${params.length}`);
    }

    if (search && search.trim()) {
      params.push(`%${search.trim()}%`);
      const idx = params.length;
      conditions.push(`(p.title ILIKE $${idx} OR p.content ILIKE $${idx})`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const result = await pool.query(
      `SELECT
         p.id,
         p.topic_id,
         t.name AS topic_name,
         p.author,
         p.title,
         p.content,
         p.image_url,
         p.created_at
       FROM posts p
       JOIN topics t ON p.topic_id = t.id
       ${whereClause}
       ORDER BY p.created_at DESC, p.id DESC`,
      params
    );

    res.json(result.rows);
  } catch (err) {
    next(err);
  }
}

async function createPost(req, res, next) {
  try {
    const { topic_id, author, title, content, image_url } = req.body;
    const resolvedAuthor = (req.user?.name || author || '').trim();
    const cleanImageUrl = image_url && String(image_url).trim() ? String(image_url).trim() : null;

    if (!resolvedAuthor) {
      return res.status(400).json({ message: 'Nama pengguna wajib diisi sebelum membuat post.' });
    }

    const result = await pool.query(
      `INSERT INTO posts (topic_id, author, title, content, image_url)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, topic_id, author, title, content, image_url, created_at`,
      [topic_id, resolvedAuthor, title, content, cleanImageUrl]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
}

async function deletePost(req, res, next) {
  try {
    const { id } = req.params;
    const requester = (
      req.user?.name ||
      req.body?.author ||
      req.query?.author ||
      req.headers['x-current-user'] ||
      ''
    ).trim();

    if (!requester) {
      return res.status(400).json({ message: 'Identitas author wajib disertakan untuk menghapus post.' });
    }

    const postRes = await pool.query('SELECT id, author FROM posts WHERE id = $1', [id]);
    if (postRes.rowCount === 0) {
      return res.status(404).json({ message: 'Post tidak ditemukan.' });
    }

    if (postRes.rows[0].author !== requester) {
      return res.status(403).json({ message: 'Kamu hanya bisa menghapus post milikmu sendiri.' });
    }

    await pool.query('DELETE FROM posts WHERE id = $1', [id]);
    res.json({ message: 'Post berhasil dihapus.', id });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAllPosts,
  createPost,
  deletePost,
};