import pg from "pg";
import { checkPassword, hashPassword } from "./password";

// needs write access, so not the read-only user. $1, $2 stop SQL injection
export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

export async function findUser(email: string, password: string) {
  const { rows } = await pool.query("SELECT id, email, password_hash FROM app.users WHERE email = $1", [email]);
  if (!rows[0] || !checkPassword(password, rows[0].password_hash)) return null;
  return { id: String(rows[0].id), email: rows[0].email as string };
}

// false if the email is already registered
export async function createUser(email: string, password: string) {
  const { rowCount } = await pool.query(
    "INSERT INTO app.users (email, password_hash) VALUES ($1, $2) ON CONFLICT (email) DO NOTHING",
    [email, hashPassword(password)],
  );
  return rowCount === 1;
}
