const pool = require('../config/db');

async function getAllTopics(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT id, name, created_by, created_at
       FROM topics
       ORDER BY id ASC`
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
}

async function createTopic(req, res, next) {
  try {
    const { name, created_by } = req.body;
    const author = created_by && created_by.trim() ? created_by.trim() : 'Daffa';

    const result = await pool.query(
      `INSERT INTO topics (name, created_by)
       VALUES ($1, $2)
       RETURNING id, name, created_by, created_at`,
      [name, author]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAllTopics,
  createTopic,
};