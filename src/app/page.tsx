"use client";
import { useState } from "react";

type Answer = {
  error?: string;
  sql?: string;
  explanation?: string;
  columns?: string[];
  rows?: unknown[][];
};

// temporary test screen; the dashboard design comes in a later step
export default function Home() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [loading, setLoading] = useState(false);

  async function ask() {
    if (!question.trim() || loading) return;
    setLoading(true);
    setAnswer(null);
    try {
      const res = await fetch("/api/ask", { method: "POST", body: JSON.stringify({ question }) });
      setAnswer(await res.json());
    } catch {
      setAnswer({ error: "Network error. Try again." });
    }
    setLoading(false);
  }

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4">
      <h1 className="text-2xl font-bold">QueryMate</h1>
      <div className="flex gap-2">
        <input
          className="min-w-0 flex-1 rounded-[10px] border border-line bg-black p-3"
          placeholder="Which city has the highest sales?"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && ask()}
        />
        <button className="rounded-[10px] bg-primary px-5" onClick={ask} disabled={loading}>
          Run
        </button>
      </div>

      {loading && <p>Thinking...</p>}
      {answer?.error && <p className="text-[#f87171]">{answer.error}</p>}
      {answer?.sql && (
        <pre className="overflow-x-auto rounded-xl border border-line bg-black p-4">{answer.sql}</pre>
      )}
      {answer?.explanation && <p>{answer.explanation}</p>}
      {answer?.rows?.length === 0 && <p>No rows found.</p>}
      {!!answer?.rows?.length && (
        <div className="overflow-x-auto rounded-xl border border-line bg-black">
          <table className="w-full text-left">
            <thead>
              <tr>{answer.columns?.map((c, i) => <th key={i} className="p-3">{c}</th>)}</tr>
            </thead>
            <tbody>
              {answer.rows.map((row, i) => (
                <tr key={i} className="border-t border-line">
                  {row.map((cell, j) => <td key={j} className="p-3">{String(cell ?? "-")}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
