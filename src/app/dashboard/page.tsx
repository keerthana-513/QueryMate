"use client";
import Link from "next/link";
import { useState } from "react";

type Answer = {
  error?: string;
  sql?: string;
  explanation?: string;
  columns?: string[];
  rows?: unknown[][];
  truncated?: boolean;
};

const samples = ["Top 5 customers", "Monthly sales", "Sales by city"];
const sections = ["Ask", "History", "Schema", "Eval", "About"];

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
  const [seconds, setSeconds] = useState<number | null>(null);

  async function ask(text = question) {
    if (!text.trim() || loading) return;
    setQuestion(text);
    setLoading(true);
    setAnswer(null);
    const start = Date.now();
    try {
      const res = await fetch("/api/ask", { method: "POST", body: JSON.stringify({ question: text }) });
      setAnswer(await res.json());
    } catch {
      setAnswer({ error: "Network error. Try again." });
    }
    setSeconds((Date.now() - start) / 1000);
    setHistory((old) => [text, ...old]);
    setLoading(false);
  }

  const columns = answer?.columns ?? [];
  const rows = answer?.rows ?? [];
  const stats = [
    ["Accuracy", "--%"], // filled after the eval step
    ["Queries this session", String(history.length)],
    ["Last response time", seconds === null ? "-- s" : `${seconds.toFixed(1)} s`],
  ];

  return (
    <div className="md:flex">
      <aside className="flex flex-wrap items-center gap-4 border-line bg-black p-4 md:sticky md:top-0 md:h-screen md:w-40 md:flex-col md:items-start md:border-r">
        <b>QueryMate</b>
        {sections.map((s) => <a key={s} href={`#${s.toLowerCase()}`}>{s}</a>)}
        <Link href="/login" className="btn md:mt-auto md:w-full">Log out</Link>
      </aside>

      <main className="min-w-0 flex-1 space-y-3 p-4">
        <h1 className="text-2xl font-bold">Dashboard</h1>

        <section id="ask" className="card space-y-3">
          <b>Ask</b>
          <div className="flex gap-2">
            <input className="field" placeholder="Unga kelvi?" maxLength={500} value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && ask()} />
            <button className="btn border-primary bg-primary" onClick={() => ask()} disabled={loading}>Run</button>
          </div>
          <div className="flex flex-wrap gap-2">
            {samples.map((s) => (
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
          <b>Answer</b>
          {loading && <p>Thinking...</p>}
          {!loading && !answer && <p>Ask a question to see the answer.</p>}
          {answer?.error && <p className="text-[#f87171]">{answer.error}</p>}
          {answer && !answer.error && <p>{answer.explanation}</p>}
        </section>

        <div className="grid gap-3 lg:grid-cols-2">
          <section className="card">
            <b>Chart</b>
            <p>Charts come in Phase 2.</p>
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

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <section id="history" className="card">
            <b>History</b>
            {!history.length && <p>Nothing yet.</p>}
            {history.slice(0, 5).map((q, i) => (
              <button key={i} className="block text-left" onClick={() => ask(q)}>{q}</button>
            ))}
          </section>
          <section id="schema" className="card">
            <b>Schema</b>
            <p>customers: id, name, city</p>
            <p>products: id, name, category, price</p>
            <p>orders: id, customer_id, order_date, status</p>
            <p>order_items: id, order_id, product_id, quantity, unit_price</p>
          </section>
          <section id="eval" className="card">
            <b>Eval</b>
            <p>Test questions: --</p>
            <p><span className="text-[#4ade80]">Pass: --</span> <span className="text-[#f87171]">Fail: --</span></p>
          </section>
          <section id="about" className="card">
            <b>About</b>
            <p>English to SQL data analyst.</p>
            <a className="underline" href="https://github.com/keerthana-513/QueryMate">GitHub</a>
          </section>
        </div>
      </main>
    </div>
  );
}
