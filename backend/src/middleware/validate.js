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
  const { name } = req.body || {};
  if (!name || typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ message: 'Nama topik wajib diisi.' });
  }
  req.body.name = name.trim();
  next();
}

function validatePostBody(req, res, next) {
  const body = req.body || {};
  const topic_id = body.topic_id;
  const author = typeof body.author === 'string' && body.author.trim()
    ? body.author
    : req.user?.name;
  const { title, content } = body;

  if (!topic_id || !Number.isInteger(Number(topic_id)) || Number(topic_id) <= 0) {
    return res.status(400).json({ message: 'Topik postingan tidak valid.' });
  }
  if (
    typeof author !== 'string' || !author.trim() ||
    typeof title !== 'string' || !title.trim() ||
    typeof content !== 'string' || !content.trim()
  ) {
    return res.status(400).json({ message: 'Author, judul, dan isi diskusi wajib diisi.' });
  }

  req.body.topic_id = Number(topic_id);
  req.body.author = author.trim();
  req.body.title = title.trim();
  req.body.content = content.trim();
  next();
}

function validateCommentBody(req, res, next) {
  const body = req.body || {};
  const author = typeof body.author === 'string' && body.author.trim()
    ? body.author
    : req.user?.name;
  const { text } = body;

  if (
    typeof author !== 'string' || !author.trim() ||
    typeof text !== 'string' || !text.trim()
  ) {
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