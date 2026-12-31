"use client";
import { useState } from "react";

export default function Feedback({ question, sql }: { question: string; sql: string }) {
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  async function send(good: boolean) {
    setStatus("saving");
    try {
      const res = await fetch("/api/feedback", { method: "POST", body: JSON.stringify({ question, sql, good }) });
      setStatus(res.ok ? "saved" : "error");
    } catch {
      setStatus("error");
    }
  }

  if (status === "saved") return <p className="mt-2 text-sm text-[#4ade80]">Thanks for the feedback.</p>;

  return (
    <div className="mt-2 flex items-center gap-2 text-sm">
      <span>Was this answer correct?</span>
      <button className="btn" aria-label="Correct" disabled={status === "saving"} onClick={() => send(true)}>👍</button>
      <button className="btn" aria-label="Wrong" disabled={status === "saving"} onClick={() => send(false)}>👎</button>
      {status === "error" && <span className="text-[#f87171]">Could not save. Try again.</span>}
    </div>
  );
}
