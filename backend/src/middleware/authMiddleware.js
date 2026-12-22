const jwt = require('jsonwebtoken');

const requireAuth = (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({
      message: 'Silakan login terlebih dahulu.'
    });
  }

  try {
    const secret = process.env.JWT_SECRET || 'dev_secret_bahas_kampus';
    const decoded = jwt.verify(token, secret);
    req.user = { name: decoded.name };
    return next();
  } catch (err) {
    return res.status(401).json({
      message: 'Token tidak valid atau sudah kedaluwarsa. Silakan login ulang.'
    });
  }
};

module.exports = { requireAuth };