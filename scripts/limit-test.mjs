// run "npm run dev" first. Sends empty requests, so no Gemini quota is used
const base = "http://localhost:3000";
const cookies = (res) => res.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
const csrf = await fetch(`${base}/api/auth/csrf`);
const { csrfToken } = await csrf.json();
const login = await fetch(`${base}/api/auth/callback/demo`, {
  method: "POST",
  redirect: "manual",
  headers: { cookie: cookies(csrf) },
  body: new URLSearchParams({ csrfToken }),
});

// a made-up visitor address, so this test does not block your own demo login
const headers = { cookie: cookies(login), "x-forwarded-for": `test-${Date.now()}` };
let allowed = 0;
let blocked = 0;
for (let i = 0; i < 22; i++) {
  const res = await fetch(`${base}/api/insight`, { method: "POST", headers, body: "{}" });
  if (res.status === 429) blocked++;
  else if (res.status === 400) allowed++;
  else throw new Error(`Unexpected status ${res.status}. Check the dev server terminal.`);
}
console.log(`allowed ${allowed}, blocked ${blocked}`);
console.log(allowed === 20 && blocked === 2 ? "PASS rate limit works" : "FAIL (if a new minute started mid-test, run again)");
