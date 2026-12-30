import assert from "node:assert";
import { test } from "node:test";
import { pickChart } from "../src/lib/chart.ts";

test("bar for names, line for months", () => {
  assert.equal(pickChart(["city", "sales"], [["Delhi", "10"], ["Pune", "5"]]).type, "bar");
  assert.equal(pickChart(["month", "sales"], [["2026-01", "10"], ["2026-02", "5"]]).type, "line");
});

test("no chart for one row or no numbers", () => {
  assert.equal(pickChart(["count"], [["20"]]), null);
  assert.equal(pickChart(["name"], [["A"], ["B"]]), null);
});
