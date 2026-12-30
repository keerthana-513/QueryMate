import assert from "node:assert";
import { test } from "node:test";
import { toggle } from "../src/lib/store.ts";

test("adds then removes a favourite", () => {
  const added = toggle([], "Sales by city");
  assert.deepEqual(added, ["Sales by city"]);
  assert.deepEqual(toggle(added, "Sales by city"), []);
});
