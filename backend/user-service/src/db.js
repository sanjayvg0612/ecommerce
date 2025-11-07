import pkg from "pg";
import dotenv from "dotenv";
dotenv.config();
const { Pool } = pkg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // You can set ssl: { rejectUnauthorized: false } for some managed DBs if needed
});

export async function query(text, params) {
  const res = await pool.query(text, params);
  return res;
}

export default pool;

