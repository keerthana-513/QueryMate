import pg from "pg";

// keep DATE as "2026-01-05" text (no timezone shift)
pg.types.setTypeParser(1082, (value) => value);

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

// real table and column names, sent to the model
export async function getSchema(): Promise<string> {
  const { rows } = await pool.query(`
    SELECT table_name,
           string_agg(column_name || ' ' || data_type, ', ' ORDER BY ordinal_position) AS columns
    FROM information_schema.columns
    WHERE table_schema = 'public'
    GROUP BY table_name`);
  return rows.map((r) => `${r.table_name}(${r.columns})`).join("\n");
}

export async function runQuery(sql: string) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN READ ONLY"); // writes fail
    await client.query("SET LOCAL statement_timeout = 5000"); // 5 seconds
    // "extended" mode allows only one statement per call
    const config = { text: sql, rowMode: "array" as const, queryMode: "extended" };
    const result = await client.query(config);
    return {
      columns: result.fields.map((f) => f.name),
      rows: result.rows.slice(0, 100) as unknown[][],
    };
  } finally {
    await client.query("ROLLBACK");
    client.release();
  }
}
