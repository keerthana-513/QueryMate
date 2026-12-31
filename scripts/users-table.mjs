// run once: creates the users table and AUTH_SECRET
import { randomBytes } from "node:crypto";
import { appendFileSync, readFileSync } from "node:fs";
import pg from "pg";

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
// separate "app" schema: the read-only user has no access, so AI queries can never see it
await client.query("CREATE SCHEMA IF NOT EXISTS app");
await client.query(`CREATE TABLE IF NOT EXISTS app.users (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL
)`);
await client.query(`CREATE TABLE IF NOT EXISTS app.uploads (
  owner TEXT PRIMARY KEY,
  file TEXT NOT NULL,
  columns JSONB NOT NULL,
  rows JSONB NOT NULL
)`);
await client.query(`CREATE TABLE IF NOT EXISTS app.usage (
  owner TEXT PRIMARY KEY,
  minute TIMESTAMPTZ NOT NULL,
  calls INT NOT NULL
)`);
await client.query(`CREATE TABLE IF NOT EXISTS app.feedback (
  id SERIAL PRIMARY KEY,
  owner TEXT NOT NULL,
  question TEXT NOT NULL,
  sql TEXT NOT NULL,
  good BOOLEAN NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
)`);
await client.end();

if (!readFileSync(".env.local", "utf8").includes("AUTH_SECRET=")) {
  appendFileSync(".env.local", `\nAUTH_SECRET=${randomBytes(32).toString("base64url")}\n`);
}
console.log("Users table and AUTH_SECRET ready.");
