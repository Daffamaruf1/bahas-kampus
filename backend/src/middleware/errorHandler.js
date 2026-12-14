function notFoundHandler(req, res) {
  res.status(404).json({ message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan.` });
}

function errorHandler(err, req, res, next) {
  console.error(err);

  // Error unik PostgreSQL (misal nama topik duplikat)
  if (err.code === '23505') {
    return res.status(409).json({ message: 'Data sudah ada (duplikat).' });
  }

  // Error foreign key PostgreSQL (misal topic_id / post_id tidak ada)
  if (err.code === '23503') {
    return res.status(400).json({ message: 'Referensi data (topik/post/komentar induk) tidak ditemukan.' });
  }

  res.status(err.status || 500).json({
    message: err.message || 'Terjadi kesalahan pada server.',
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};