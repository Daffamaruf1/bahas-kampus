function validateIdParam(paramName = 'id') {
  return (req, res, next) => {
    const id = Number(req.params[paramName]);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: `Parameter ${paramName} tidak valid.` });
    }
    req.params[paramName] = id;
    next();
  };
}

function validateTopicBody(req, res, next) {
  const { name } = req.body;
  if (!name || typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ message: 'Nama topik wajib diisi.' });
  }
  req.body.name = name.trim();
  next();
}

function validatePostBody(req, res, next) {
  const { topic_id, author, title, content } = req.body;
  if (!topic_id || !Number.isInteger(Number(topic_id)) || Number(topic_id) <= 0) {
    return res.status(400).json({ message: 'Topik postingan tidak valid.' });
  }
  if (!author || !author.trim() || !title || !title.trim() || !content || !content.trim()) {
    return res.status(400).json({ message: 'Author, judul, dan isi diskusi wajib diisi.' });
  }
  req.body.topic_id = Number(topic_id);
  req.body.author = author.trim();
  req.body.title = title.trim();
  req.body.content = content.trim();
  next();
}

function validateCommentBody(req, res, next) {
  const { author, text } = req.body;
  if (!author || !author.trim() || !text || !text.trim()) {
    return res.status(400).json({ message: 'Author dan isi komentar wajib diisi.' });
  }
  req.body.author = author.trim();
  req.body.text = text.trim();
  next();
}

module.exports = {
  validateIdParam,
  validateTopicBody,
  validatePostBody,
  validateCommentBody,
};