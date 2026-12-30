// run "npm run dev" first, then "npm run eval" in a second terminal
import { writeFileSync } from "node:fs";
import pg from "pg";
import questions from "../eval/questions.mjs";
import { sameResult } from "../eval/compare.mjs";

const sleep = (seconds) => new Promise((done) => setTimeout(done, seconds * 1000));

// 500 without SQL = API problem (like rate limit), so wait and try again
async function ask(question) {
  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await fetch("http://localhost:3000/api/ask", { method: "POST", body: JSON.stringify({ question }) });
    const answer = await res.json();
    if (res.status !== 500 || answer.sql) return { res, answer };
    if (attempt < 4) {
      console.log("API error, waiting 60 seconds...");
      await sleep(60);
    }
  }
  throw new Error("API error, check the dev server terminal. Score not saved.");
}

pg.types.setTypeParser(1082, (value) => value); // dates as text, like the app
const client = new pg.Client({ connectionString: process.env.DATABASE_URL_READONLY });
await client.connect();

let pass = 0;
const failed = [];
for (const [question, sql] of questions) {
  const expected = (await client.query({ text: sql, rowMode: "array" })).rows;
  const { res, answer } = await ask(question);

  const ok = res.ok && sameResult(expected, answer.rows);
  if (ok) pass++;
  else failed.push({ question, sql: answer.sql ?? "" });
  console.log(ok ? "PASS" : "FAIL", question);
  await sleep(6); // stay under the free rate limit
}
await client.end();

const total = questions.length;
const accuracy = Math.round((pass / total) * 100);
writeFileSync("eval/result.json", JSON.stringify({ total, pass, fail: total - pass, accuracy, failed }, null, 2));
console.log(`Accuracy: ${pass}/${total} = ${accuracy}%`);
