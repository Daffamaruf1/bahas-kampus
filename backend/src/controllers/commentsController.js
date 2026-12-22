const pool = require('../config/db');

function buildCommentTree(rows) {
  const map = new Map();
  const roots = [];

  for (const row of rows) {
    map.set(row.id, { ...row, replies: [] });
  }

  for (const item of map.values()) {
    if (item.parent_comment_id && map.has(item.parent_comment_id)) {
      map.get(item.parent_comment_id).replies.push(item);
    } else {
      roots.push(item);
    }
  }

  return roots;
}

async function getCommentsByPost(req, res, next) {
  try {
    const { postId } = req.params;

    const postRes = await pool.query('SELECT id FROM posts WHERE id = $1', [postId]);
    if (postRes.rowCount === 0) {
      return res.status(404).json({ message: 'Post tidak ditemukan.' });
    }

    const result = await pool.query(
      `SELECT id, post_id, parent_comment_id, author, text, created_at
       FROM comments
       WHERE post_id = $1
       ORDER BY created_at ASC, id ASC`,
      [postId]
    );

    res.json(buildCommentTree(result.rows));
  } catch (err) {
    next(err);
  }
}

async function createComment(req, res, next) {
  try {
    const { postId } = req.params;
    const { author, text, parent_comment_id } = req.body;
    const resolvedAuthor = (req.user?.name || author || '').trim();

    if (!resolvedAuthor) {
      return res.status(400).json({ message: 'Identitas author wajib diisi sebelum mengirim komentar.' });
    }

    const postRes = await pool.query('SELECT id FROM posts WHERE id = $1', [postId]);
    if (postRes.rowCount === 0) {
      return res.status(404).json({ message: 'Post tidak ditemukan.' });
    }

    let parentId = null;
    if (parent_comment_id !== undefined && parent_comment_id !== null && parent_comment_id !== '') {
      parentId = Number(parent_comment_id);
      if (!Number.isInteger(parentId) || parentId <= 0) {
        return res.status(400).json({ message: 'parent_comment_id tidak valid.' });
      }

      const parentRes = await pool.query(
        'SELECT id, post_id FROM comments WHERE id = $1',
        [parentId]
      );
      if (parentRes.rowCount === 0 || parentRes.rows[0].post_id !== Number(postId)) {
        return res.status(400).json({ message: 'Komentar induk tidak ditemukan pada post ini.' });
      }
    }

    const result = await pool.query(
      `INSERT INTO comments (post_id, parent_comment_id, author, text)
       VALUES ($1, $2, $3, $4)
       RETURNING id, post_id, parent_comment_id, author, text, created_at`,
      [postId, parentId, resolvedAuthor, text]
    );

    res.status(201).json({ ...result.rows[0], replies: [] });
  } catch (err) {
    next(err);
  }
}

async function deleteComment(req, res, next) {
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
      return res.status(400).json({ message: 'Identitas author wajib disertakan untuk menghapus komentar.' });
    }

    const commentRes = await pool.query('SELECT id, author FROM comments WHERE id = $1', [id]);
    if (commentRes.rowCount === 0) {
      return res.status(404).json({ message: 'Komentar tidak ditemukan.' });
    }

    if (commentRes.rows[0].author !== requester) {
      return res.status(403).json({ message: 'Kamu hanya bisa menghapus komentar milikmu sendiri.' });
    }

    await pool.query('DELETE FROM comments WHERE id = $1', [id]);
    res.json({ message: 'Komentar berhasil dihapus.', id });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getCommentsByPost,
  createComment,
  deleteComment,
};