"use client";
import { useEffect, useState } from "react";

type Props = { question: string; columns: string[]; rows: unknown[][] };

export default function Insight({ question, columns, rows }: Props) {
  const [text, setText] = useState("Writing insight...");

  useEffect(() => {
    // the timer stops React's dev mode from calling the API twice
    const timer = setTimeout(async () => {
      try {
        const res = await fetch("/api/insight", { method: "POST", body: JSON.stringify({ question, columns, rows }) });
        const data = await res.json();
        setText(data.insight ?? data.error);
      } catch {
        setText("Insight not available right now.");
      }
    });
    return () => clearTimeout(timer);
  }, [question, columns, rows]);

  return <p className="mt-2 whitespace-pre-line">{text}</p>;
}
