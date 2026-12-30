import type { Column } from "./csv";
import { pool } from "./users";

export type Upload = { file: string; columns: Column[]; rows: Record<string, string | null>[] };

// every query is filtered by owner, so users only ever see their own file
export async function getUpload(owner: string): Promise<Upload | null> {
  const { rows } = await pool.query("SELECT file, columns, rows FROM app.uploads WHERE owner = $1", [owner]);
  return rows[0] ?? null;
}

// one file per user: a new upload replaces the old one
export async function saveUpload(owner: string, { file, columns, rows }: Upload) {
  await pool.query(
    `INSERT INTO app.uploads (owner, file, columns, rows) VALUES ($1, $2, $3, $4)
     ON CONFLICT (owner) DO UPDATE SET file = $2, columns = $3, rows = $4`,
    [owner, file, JSON.stringify(columns), JSON.stringify(rows)],
  );
}

export async function deleteUpload(owner: string) {
  await pool.query("DELETE FROM app.uploads WHERE owner = $1", [owner]);
}
