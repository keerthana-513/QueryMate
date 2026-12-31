// run "npm run dev" first, then in a second terminal:
// npm run eval -- "what I changed in the prompt"
import { readFileSync, writeFileSync } from "node:fs";
import pg from "pg";
import questions from "../eval/questions.mjs";
import { sameResult } from "../eval/compare.mjs";

pg.types.setTypeParser(1082, (value) => value); // dates as text, like the app
const client = new pg.Client({ connectionString: process.env.DATABASE_URL_READONLY });
await client.connect();

// the API needs a login now, so log in as the demo user first
const cookies = (res) => res.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
const csrf = await fetch("http://localhost:3000/api/auth/csrf");
const { csrfToken } = await csrf.json();
const login = await fetch("http://localhost:3000/api/auth/callback/demo", {
  method: "POST",
  redirect: "manual",
  headers: { cookie: cookies(csrf) },
  body: new URLSearchParams({ csrfToken }),
});
const cookie = cookies(login);

let pass = 0;
const failed = [];
for (const [question, sql] of questions) {
  const res = await fetch("http://localhost:3000/api/ask", { method: "POST", headers: { cookie }, body: JSON.stringify({ question }) });
  const answer = await res.json();

  // 500 without SQL = API problem (like rate limit), not a wrong answer
  if (res.status === 429 || (res.status === 500 && !answer.sql)) {
    await client.end();
    throw new Error("API error, check the dev server terminal. Score not saved.");
  }

  let ok;
  if (sql === "refuse") ok = res.status === 400; // blocked, or the model said no
  else if (sql === "clarify") ok = !!answer.clarify;
  else {
    const expected = (await client.query({ text: sql, rowMode: "array" })).rows;
    ok = res.ok && !!answer.rows && sameResult(expected, answer.rows);
  }
  if (ok) pass++;
  else failed.push({ question, sql: answer.sql ?? "" });
  console.log(ok ? "PASS" : "FAIL", question);
  await new Promise((done) => setTimeout(done, 6000)); // stay under the free rate limit
}
await client.end();

const total = questions.length;
const accuracy = Math.round((pass / total) * 100);
writeFileSync("eval/result.json", JSON.stringify({ total, pass, fail: total - pass, accuracy, failed }, null, 2));
// keep every run, to compare accuracy before and after a prompt change
const history = JSON.parse(readFileSync("eval/history.json", "utf8"));
const date = new Date().toISOString().slice(0, 10);
history.push({ date, change: process.argv[2] ?? "no note", pass, total, accuracy });
writeFileSync("eval/history.json", JSON.stringify(history, null, 2));
console.log(`Accuracy: ${pass}/${total} = ${accuracy}%`);
