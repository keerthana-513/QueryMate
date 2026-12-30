import assert from "node:assert";
import { test } from "node:test";
import { checkPassword, hashPassword } from "../src/lib/password.ts";

test("right password passes, wrong one fails", () => {
  const stored = hashPassword("secret123");
  assert.ok(!stored.includes("secret123"));
  assert.ok(checkPassword("secret123", stored));
  assert.ok(!checkPassword("secret124", stored));
});
