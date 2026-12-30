import assert from "node:assert";
import { test } from "node:test";
import { withRetry } from "../src/lib/retry.ts";

const generate = async (failed) => ({ sql: failed ? "good" : "bad", explanation: "" });
const run = async (sql) => {
  if (sql === "bad") throw new Error("column does not exist");
  return "rows";
};

test("fixes the query using the error", async () => {
  const out = await withRetry(generate, run, () => true);
  assert.equal(out.result, "rows");
  assert.equal(out.retries, 1);
});

test("stops after 3 retries", async () => {
  let calls = 0;
  const alwaysBad = async () => ({ sql: "bad", explanation: String(++calls) });
  await assert.rejects(withRetry(alwaysBad, run, () => true));
  assert.equal(calls, 4); // 1 first try + 3 retries
});

test("does not retry when not allowed", async () => {
  await assert.rejects(withRetry(generate, run, () => false));
});
