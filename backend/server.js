require('dotenv').config();
const app = require('./src/app');
const pool = require('./src/config/db');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await pool.query('SELECT 1');
    console.log('Koneksi ke PostgreSQL berhasil.');

    const PORT = Number(process.env.PORT) || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server Bahas Kampus berjalan di port ${PORT}`);
});

  } catch (err) {
    console.error('Gagal terhubung ke PostgreSQL:', err.message);
    process.exit(1);
  }
}

startServer();