import { readFileSync } from "node:fs";
import pg from "pg";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL missing in .env.local");

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

try {
  await client.query("BEGIN"); // all or nothing
  await client.query(readFileSync("db/schema.sql", "utf8"));
  await client.query(readFileSync("db/seed.sql", "utf8"));
  await client.query("COMMIT");

  for (const table of ["customers", "products", "orders", "order_items"]) {
    const { rows } = await client.query(`SELECT COUNT(*) FROM ${table}`);
    console.log(table, rows[0].count);
  }
} finally {
  await client.end(); // an unfinished transaction is rolled back
}
