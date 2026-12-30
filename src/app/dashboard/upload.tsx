"use client";
import { useEffect, useState } from "react";

type Info = { file?: string; columns?: { name: string; type: string }[]; count?: number; error?: string };

export default function Upload() {
  const [info, setInfo] = useState<Info | null>(null); // null = loading

  async function call(options?: RequestInit) {
    setInfo(null);
    try {
      setInfo(await (await fetch("/api/upload", options)).json());
    } catch {
      setInfo({ error: "Network error. Try again." });
    }
  }

  useEffect(() => {
    call();
  }, []);

  async function upload(file?: File) {
    if (!file) return;
    if (file.size > 1_000_000) return setInfo({ error: "Choose a CSV file under 1 MB." });
    await call({ method: "POST", body: JSON.stringify({ file: file.name, text: await file.text() }) });
  }

  return (
    <section className="card space-y-3">
      <b>Your CSV file</b>
      <p className="text-sm">Max 1 MB, 5000 rows. Do not upload private data: results are sent to the AI for insights.</p>
      <input type="file" accept=".csv" disabled={!info} onChange={(e) => upload(e.target.files?.[0])} />
      {!info && <p>Loading...</p>}
      {info?.error && <p className="text-[#f87171]">{info.error}</p>}
      {info && !info.error && !info.file && <p>No file uploaded yet.</p>}
      {info?.file && (
        <>
          <p>{info.file}: {info.count} rows</p>
          <p className="font-mono text-sm">{info.columns?.map((c) => `${c.name} (${c.type})`).join(", ")}</p>
          <button className="btn" onClick={() => call({ method: "DELETE" })}>Delete file</button>
        </>
      )}
    </section>
  );
}
