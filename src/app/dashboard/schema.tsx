"use client";
import { useEffect, useState } from "react";
import type { Table } from "@/lib/db";

export default function Schema() {
  const [tables, setTables] = useState<Table[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/schema")
      .then((res) => res.json())
      .then((data) => (data.tables ? setTables(data.tables) : setError(data.error)))
      .catch(() => setError("Network error. Try again."));
  }, []);

  if (error) return <p className="text-[#f87171]">{error}</p>;
  if (!tables) return <p>Loading schema...</p>;
  if (!tables.length) return <p>No tables found.</p>;

  return tables.map((table) => (
    <section key={table.name} className="card overflow-x-auto">
      <b>{table.name}</b>
      <table className="w-full text-left text-sm">
        <thead>
          <tr>
            {table.columns.map((c) => (
              <th key={c.name} className="p-2">{c.name}<br /><span className="font-mono font-normal">{c.type}</span></th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, i) => (
            <tr key={i} className="border-t border-line">
              {row.map((cell, j) => <td key={j} className="p-2">{String(cell ?? "-")}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  ));
}
