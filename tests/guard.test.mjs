import assert from "node:assert";
import { test } from "node:test";
import { cleanSql } from "../src/lib/guard.ts";

test("allows SELECT and WITH", () => {
  assert.equal(cleanSql("SELECT 1;"), "SELECT 1");
  cleanSql("WITH a AS (SELECT 1) SELECT * FROM a");
  cleanSql("SELECT * FROM orders WHERE status = 'delivered'");
});

test("blocks everything else", () => {
  const bad = [
    "DELETE FROM orders",
    "DROP TABLE orders",
    "SELECT 1; DROP TABLE orders",
    "WITH x AS (DELETE FROM orders RETURNING *) SELECT * FROM x",
    "SELECT * INTO copy_table FROM orders",
    "SELECT * FROM pg_roles",
  ];
  for (const sql of bad) assert.throws(() => cleanSql(sql), sql);
});
