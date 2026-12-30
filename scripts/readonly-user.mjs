import { randomBytes } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import pg from "pg";

const ROLE = "querymate_reader";
const password = "Aa1-" + randomBytes(24).toString("base64url"); // never printed

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
const found = await client.query("SELECT 1 FROM pg_roles WHERE rolname = $1", [ROLE]);
await client.query(`${found.rowCount ? "ALTER" : "CREATE"} ROLE ${ROLE} LOGIN PASSWORD '${password}'`);
await client.query(`GRANT USAGE ON SCHEMA public TO ${ROLE}`);
await client.query(`GRANT SELECT ON customers, products, orders, order_items TO ${ROLE}`);
await client.end();

// same database, different user: save it straight into .env.local
const url = new URL(process.env.DATABASE_URL);
url.username = ROLE;
url.password = password;
const old = readFileSync(".env.local", "utf8")
  .split(/\r?\n/)
  .filter((line) => line && !line.startsWith("DATABASE_URL_READONLY="));
writeFileSync(".env.local", [...old, `DATABASE_URL_READONLY=${url}`, ""].join("\n"));
console.log("Read-only user ready. Saved to .env.local");
