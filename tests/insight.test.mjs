import assert from "node:assert";
import { test } from "node:test";
import { insightPrompt } from "../src/lib/insight.ts";

test("prompt carries the result, capped at 100 rows", () => {
  const rows = Array.from({ length: 150 }, (_, i) => [`row${i}`]);
  const prompt = insightPrompt("Names", ["name"], rows);
  assert.ok(prompt.includes("row99"));
  assert.ok(!prompt.includes("row100"));
});
