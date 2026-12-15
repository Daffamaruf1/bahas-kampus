require('dotenv').config();
const app = require('./src/app');
const pool = require('./src/config/db');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await pool.query('SELECT 1');
    console.log('Koneksi ke PostgreSQL berhasil.');

    app.listen(PORT, () => {
      console.log(`Server Bahas Kampus berjalan di http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Gagal terhubung ke PostgreSQL:', err.message);
    process.exit(1);
  }
}

startServer();