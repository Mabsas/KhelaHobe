import pg from "pg";

const { Pool } = pg;

const isProduction = process.env.NODE_ENV === "production";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: Number(process.env.DB_POOL_MAX) || 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
  keepAlive: true,
  ...(isProduction && {
    ssl: { rejectUnauthorized: false },
  }),
});

pool.on("error", (error) => {
  console.error("Unexpected PostgreSQL idle client error:", error.message);
});

export default pool;
