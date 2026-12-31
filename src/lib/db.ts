import pg from "pg";
import type { Upload } from "./uploads";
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
  // tell the model which dates exist, so "March" gets the right year
  const dates = await pool.query("SELECT min(order_date)::text AS first, max(order_date)::text AS last FROM orders");
  const range = `orders.order_date is between ${dates.rows[0].first} and ${dates.rows[0].last}. If no year is given, use the latest year in this range.`;
  return [...rows.map((r) => `${r.table_name}(${r.columns})`), range].join("\n");
}

export async function runQuery(sql: string, upload?: Upload) {
  // row limit: ask for 101 so we know if there were more than 100
  const limited = `SELECT * FROM (\n${cleanSql(sql)}\n) AS q LIMIT 101`;
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    if (upload) {
      // the user's file becomes a temporary table that only this transaction can see
      const columns = upload.columns.map((c) => `"${c.name}" ${c.type}`).join(", ");
      await client.query(`CREATE TEMP TABLE my_data (${columns}) ON COMMIT DROP`);
      await client.query("INSERT INTO my_data SELECT * FROM json_populate_recordset(NULL::my_data, $1)", [
        JSON.stringify(upload.rows),
      ]);
    }
    await client.query("SET TRANSACTION READ ONLY"); // writes fail from here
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

export type Table = { name: string; columns: { name: string; type: string }[]; rows: unknown[][] };

// for the Schema page: every table, its column types and 5 sample rows
export async function exploreSchema(): Promise<Table[]> {
  if (!connectionString) throw new Error("DATABASE_URL_READONLY missing in .env.local");
  const { rows } = await pool.query(`
    SELECT table_name, column_name, data_type
    FROM information_schema.columns
    WHERE table_schema = 'public'
    ORDER BY table_name, ordinal_position`);

  const names = [...new Set<string>(rows.map((r) => r.table_name))];
  return Promise.all(
    names.map(async (name) => {
      // table names come from the database itself, and are still quoted to be safe
      const sample = await pool.query({ text: `SELECT * FROM ${pg.escapeIdentifier(name)} LIMIT 5`, rowMode: "array" });
      const columns = rows.filter((r) => r.table_name === name).map((r) => ({ name: r.column_name, type: r.data_type }));
      return { name, columns, rows: sample.rows as unknown[][] };
    }),
  );
}
