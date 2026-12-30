// run "npm run dev" first, then "npm run eval" in a second terminal
import { writeFileSync } from "node:fs";
import pg from "pg";
import questions from "../eval/questions.mjs";
import { sameResult } from "../eval/compare.mjs";

pg.types.setTypeParser(1082, (value) => value); // dates as text, like the app
const client = new pg.Client({ connectionString: process.env.DATABASE_URL_READONLY });
await client.connect();

let pass = 0;
const failed = [];
for (const [question, sql] of questions) {
  const expected = (await client.query({ text: sql, rowMode: "array" })).rows;
  const res = await fetch("http://localhost:3000/api/ask", { method: "POST", body: JSON.stringify({ question }) });
  const answer = await res.json();

  // 500 without SQL = API problem (like rate limit), not a wrong answer
  if (res.status === 500 && !answer.sql) {
    await client.end();
    throw new Error("API error, check the dev server terminal. Score not saved.");
  }

  const ok = res.ok && !!answer.rows && sameResult(expected, answer.rows);
  if (ok) pass++;
  else failed.push({ question, sql: answer.sql ?? "" });
  console.log(ok ? "PASS" : "FAIL", question);
  await new Promise((done) => setTimeout(done, 6000)); // stay under the free rate limit
}
await client.end();

const total = questions.length;
const accuracy = Math.round((pass / total) * 100);
writeFileSync("eval/result.json", JSON.stringify({ total, pass, fail: total - pass, accuracy, failed }, null, 2));
console.log(`Accuracy: ${pass}/${total} = ${accuracy}%`);
