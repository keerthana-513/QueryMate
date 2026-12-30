import assert from "node:assert";
import { test } from "node:test";
import { sameResult } from "../eval/compare.mjs";

test("ignores order, extra columns and decimals", () => {
  assert.ok(sameResult([["A", "10.00"], ["B", "5"]], [["x", "B", 5], ["y", "A", 10]]));
});

test("catches wrong or missing rows", () => {
  assert.ok(!sameResult([["A", 10]], [["A", 11]]));
  assert.ok(!sameResult([["A"], ["B"]], [["A"]]));
});
