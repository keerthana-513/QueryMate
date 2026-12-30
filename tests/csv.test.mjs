import assert from "node:assert";
import { test } from "node:test";
import { parseCsv } from "../src/lib/csv.ts";

test("cleans names and finds types", () => {
  const { columns, rows } = parseCsv('Name,Total (Rs),Total Rs,Joined\nA,10.5,1,2026-01-05\n"B, K",,2,2026-02-01');
  assert.deepEqual(columns.map((c) => c.name), ["name", "total_rs_", "total_rs", "joined"]);
  assert.deepEqual(columns.map((c) => c.type), ["text", "numeric", "numeric", "date"]);
  assert.equal(rows[1].name, "B, K");
  assert.equal(rows[1].total_rs_, null);
});

test("impossible date stays text, empty file fails", () => {
  assert.equal(parseCsv("d\n2026-02-30").columns[0].type, "text");
  assert.throws(() => parseCsv("only_header"));
});
