import pg from "pg";
import { cleanSql } from "./guard";

// keep DATE as "2026-01-05" text (no timezone shift)
pg.types.setTypeParser(1082, (value) => value);

// the app only ever logs in as the read-only user
const connectionString = process.env.DATABASE_URL_READONLY;
const pool = new pg.Pool({ connectionString });

// real table and column names, sent to the model
export async function getSchema(): Promise<string> {
  if (!connectionString) throw new Error("DATABASE_URL_READONLY missing in .env.local");
  const { rows } = await pool.query(`
    SELECT table_name,
           string_agg(column_name || ' ' || data_type, ', ' ORDER BY ordinal_position) AS columns
    FROM information_schema.columns
    WHERE table_schema = 'public'
    GROUP BY table_name`);
  return rows.map((r) => `${r.table_name}(${r.columns})`).join("\n");
}

export async function runQuery(sql: string) {
  // row limit: ask for 101 so we know if there were more than 100
  const limited = `SELECT * FROM (\n${cleanSql(sql)}\n) AS q LIMIT 101`;
  const client = await pool.connect();
  try {
    await client.query("BEGIN READ ONLY"); // writes fail
    await client.query("SET LOCAL statement_timeout = 5000"); // 5 seconds
    // "extended" mode allows only one statement per call
    const config = { text: limited, rowMode: "array" as const, queryMode: "extended" };
    const result = await client.query(config);
    return {
      columns: result.fields.map((f) => f.name),
      rows: result.rows.slice(0, 100) as unknown[][],
      truncated: result.rows.length > 100,
    };
  } finally {
    await client.query("ROLLBACK");
    client.release();
  }
}
