const { Pool } = require("pg");
require("dotenv").config();

const sslEnabled =
  process.env.DB_SSL === "true" ||
  process.env.PGSSLMODE === "require" ||
  (process.env.NODE_ENV === "production" && Boolean(process.env.DATABASE_URL));

const sslConfig = sslEnabled ? { rejectUnauthorized: false } : false;

const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: sslConfig,
    })
  : new Pool({
      host: process.env.PGHOST || process.env.DB_HOST || "localhost",
      port: Number(process.env.PGPORT || process.env.DB_PORT) || 5432,
      database: process.env.PGDATABASE || process.env.DB_NAME || "bahas_kampus",
      user: process.env.PGUSER || process.env.DB_USER,
      password: process.env.PGPASSWORD || process.env.DB_PASSWORD,
      ssl: sslConfig,
    });

pool.on("error", (err) => {
  console.error("Unexpected error on idle PostgreSQL client:", err);
});

module.exports = pool;
