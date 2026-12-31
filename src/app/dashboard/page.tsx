"use client";
import { signOut } from "next-auth/react";
import { useEffect, useState } from "react";
import { load, save, toggle } from "@/lib/store";
import Chart from "./chart";
import Feedback from "./feedback";
import Insight from "./insight";
import Mic from "./mic";
import Schema from "./schema";
import Upload from "./upload";
import runs from "../../../eval/history.json";
import result from "../../../eval/result.json";

type Answer = {
  error?: string;
  sql?: string;
  explanation?: string;
  columns?: string[];
  rows?: unknown[][];
  truncated?: boolean;
  retries?: number;
  clarify?: string;
  options?: string[];
};

const samples = ["Top 5 customers", "Monthly sales", "Sales by city"];
const sections = ["Ask", "Upload", "History", "Schema", "Eval", "About"];

function downloadCsv(columns: string[], rows: unknown[][]) {
  // quote every cell so commas inside values don't break columns
  const csv = [columns, ...rows]
    .map((row) => row.map((v) => `"${String(v ?? "").replaceAll('"', '""')}"`).join(","))
    .join("\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  link.download = "result.csv";
  link.click();
  URL.revokeObjectURL(link.href);
}

export default function Dashboard() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [previous, setPrevious] = useState<{ question: string; sql: string } | null>(null);
  const [view, setView] = useState("Ask"); // which sidebar section is open
  const [mine, setMine] = useState(false); // ask about my CSV instead of demo data
  const [favourites, setFavourites] = useState<string[]>([]);
  const [times, setTimes] = useState<number[]>([]); // seconds per query

  // localStorage exists only in the browser, so read it after the page loads
  useEffect(() => {
    setHistory(load("history"));
    setFavourites(load("favourites"));
  }, []);

  function star(q: string) {
    const next = toggle(favourites, q);
    setFavourites(next);
    save("favourites", next);
  }

  async function ask(text = question) {
    setView("Ask"); // a click in History comes back here
    if (!text.trim() || loading) return;
    setQuestion(text);
    setLoading(true);
    setAnswer(null);
    const start = Date.now();
    try {
      const res = await fetch("/api/ask", { method: "POST", body: JSON.stringify({ question: text, previous, mine }) });
      const data: Answer = await res.json();
      setAnswer(data);
      // remember only questions that worked
      if (res.ok && data.sql) setPrevious({ question: text, sql: data.sql });
    } catch {
      setAnswer({ error: "Network error. Try again." });
    }
    const taken = (Date.now() - start) / 1000;
    setTimes((old) => [...old, taken]);
    const next = [text, ...history].slice(0, 50); // keep the last 50
    setHistory(next);
    save("history", next);
    setLoading(false);
  }

  const columns = answer?.columns ?? [];
  const rows = answer?.rows ?? [];
  const average = times.reduce((sum, t) => sum + t, 0) / times.length;
  const stats = [
    ["Accuracy", `${result.accuracy ?? "--"}%`], // from the last eval run
    ["Total queries", String(history.length)], // last 50, this browser
    ["Avg response time", times.length ? `${average.toFixed(1)} s` : "-- s"],
  ];

  return (
    <div className="md:flex">
      <aside className="flex flex-wrap items-center gap-4 border-line bg-black p-4 md:sticky md:top-0 md:h-screen md:w-40 md:flex-col md:items-start md:border-r">
        <b>QueryMate</b>
        {sections.map((s) => (
          <button key={s} className={s === view ? "font-bold underline" : ""} onClick={() => setView(s)}>{s}</button>
        ))}
        <button className="btn md:mt-auto md:w-full" onClick={() => signOut({ redirectTo: "/login" })}>Log out</button>
      </aside>

      <main className="min-w-0 flex-1 space-y-3 p-4">
        <h1 className="text-2xl font-bold">{view === "Ask" ? "Dashboard" : view}</h1>

        {/* hidden, not removed, so the answer stays when you switch back */}
        <div className={view === "Ask" ? "space-y-3" : "hidden"}>

        <section id="ask" className="card space-y-3">
          <b>Ask</b>
          <label className="flex items-center gap-2 text-sm">
            {/* switching data starts a new topic */}
            <input type="checkbox" checked={mine} onChange={(e) => { setMine(e.target.checked); setPrevious(null); }} />
            Use my CSV file
          </label>
          <div className="flex gap-2">
            <input className="field" placeholder="Ask a question about your data" maxLength={500} value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && ask()} />
            <Mic onText={setQuestion} />
            <button className="btn border-primary bg-primary" onClick={() => ask()} disabled={loading}>Run</button>
          </div>
          {previous && (
            <p className="text-sm">
              Follow-up on: {previous.question}{" "}
              <button className="underline" onClick={() => setPrevious(null)}>New topic</button>
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            {!mine && samples.map((s) => (
              <button key={s} className="btn" onClick={() => ask(s)} disabled={loading}>{s}</button>
            ))}
          </div>
        </section>

        <div className="grid gap-3 sm:grid-cols-3">
          {stats.map(([label, value]) => (
            <div key={label} className="card">
              <p>{label}</p>
              <p className="text-2xl font-bold">{value}</p>
            </div>
          ))}
        </div>

        <section className="card">
          <b>Answer + Insights</b>
          {loading && <p>Thinking...</p>}
          {!loading && !answer && <p>Ask a question to see the answer.</p>}
          {answer?.error && <p className="text-[#f87171]">{answer.error}</p>}
          {answer && !answer.error && <p>{answer.explanation}</p>}
          {answer?.clarify && (
            <div className="space-y-2">
              <p>{answer.clarify}</p>
              <div className="flex flex-wrap gap-2">
                {answer.options?.map((option) => (
                  // ask again with the chosen meaning added to the question
                  <button key={option} className="btn" onClick={() => ask(`${history[0]} (${option})`)}>{option}</button>
                ))}
              </div>
            </div>
          )}
          {!!answer?.retries && <p className="text-sm">SQL fixed after {answer.retries} retry(s).</p>}
          {rows.length > 0 && <Insight question={history[0]} columns={columns} rows={rows} />}
          {answer?.sql && !answer.error && <Feedback question={history[0]} sql={answer.sql} />}
        </section>

        <div className="grid gap-3 lg:grid-cols-2">
          <section className="card">
            <b>Chart</b>
            <Chart columns={columns} rows={rows} />
          </section>
          <section className="card space-y-2">
            <b>SQL</b>
            <pre className="whitespace-pre-wrap text-sm">{answer?.sql || "No query yet."}</pre>
            <button className="btn" disabled={!answer?.sql}
              onClick={() => navigator.clipboard.writeText(answer?.sql ?? "")}>Copy</button>
          </section>
        </div>

        <section className="card space-y-2">
          <b>Result table</b>
          {!rows.length && <p>No rows to show.</p>}
          {answer?.truncated && <p>Showing the first 100 rows.</p>}
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr>{columns.map((c, i) => <th key={i} className="p-2">{c}</th>)}</tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={i} className="border-t border-line">
                    {row.map((cell, j) => <td key={j} className="p-2">{String(cell ?? "-")}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button className="btn" disabled={!rows.length} onClick={() => downloadCsv(columns, rows)}>
            Download CSV
          </button>
        </section>

        </div>

        {view === "History" && (
          <section className="card">
            <b>History</b>
            {!history.length && !favourites.length && <p>Nothing yet.</p>}
            {/* favourites first, then recent questions without repeats */}
            {[...new Set([...favourites, ...history])].map((q) => (
              <div key={q} className="flex gap-2">
                <button aria-label="Save favourite" onClick={() => star(q)}>{favourites.includes(q) ? "★" : "☆"}</button>
                <button className="text-left" onClick={() => ask(q)}>{q}</button>
              </div>
            ))}
          </section>
        )}
        {view === "Schema" && <Schema />}
        {view === "Upload" && <Upload />}
        {view === "Eval" && (
          <section className="card">
            <b>Eval</b>
            <p>Test questions: {result.total ?? "--"}</p>
            <p><span className="text-[#4ade80]">Pass: {result.pass ?? "--"}</span> <span className="text-[#f87171]">Fail: {result.fail ?? "--"}</span></p>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr><th className="p-2">Date</th><th className="p-2">Change</th><th className="p-2">Passed</th><th className="p-2">Accuracy</th></tr>
                </thead>
                <tbody>
                  {runs.map((run, i) => (
                    <tr key={i} className="border-t border-line">
                      <td className="p-2">{run.date}</td>
                      <td className="p-2">{run.change}</td>
                      <td className="p-2">{run.pass}/{run.total}</td>
                      <td className="p-2">{run.accuracy}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
        {view === "About" && (
          <section className="card">
            <b>About</b>
            <p>Architecture diagram: coming with the README.</p>
            <a className="underline" href="https://github.com/keerthana-513/QueryMate">GitHub</a>
          </section>
        )}
      </main>
    </div>
  );
}
