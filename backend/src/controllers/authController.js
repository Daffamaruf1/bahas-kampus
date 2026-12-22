const jwt = require('jsonwebtoken');

const login = (req, res) => {
  const rawName = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  // Password sengaja dibiarkan opsional (boleh kosong / tidak dikirim)
  const password = req.body?.password ?? '';

  if (!rawName) {
    return res.status(400).json({
      message: 'Nama pengguna wajib diisi.'
    });
  }

  const secret = process.env.JWT_SECRET || 'dev_secret_bahas_kampus';
  const token = jwt.sign(
    { name: rawName, hasPassword: Boolean(password) },
    secret,
    { expiresIn: '7d' }
  );

  return res.status(200).json({
    message: 'Login berhasil.',
    token,
    user: { name: rawName }
  });
};

module.exports = { login };