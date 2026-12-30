"use client";
import { Bar, BarChart, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { pickChart } from "@/lib/chart";

export default function Chart({ columns, rows }: { columns: string[]; rows: unknown[][] }) {
  const chart = pickChart(columns, rows);
  if (!chart) return <p>{rows.length ? "No chart for this result." : "Ask a question to see a chart."}</p>;

  // same axes and tooltip for both chart types
  const common = (
    <>
      <XAxis dataKey="name" stroke="#fff" fontSize={12} interval={0} angle={-35} textAnchor="end" height={70} />
      <YAxis stroke="#fff" fontSize={12} />
      <Tooltip contentStyle={{ background: "#000", borderColor: "#262626" }} cursor={{ fill: "#161616" }} />
    </>
  );

  return (
    <div className="mt-3 h-64">
      <ResponsiveContainer width="100%" height="100%">
        {chart.type === "line" ? (
          <LineChart data={chart.data}>
            {common}
            <Line dataKey="value" name={chart.label} stroke="#3b82f6" strokeWidth={2} />
          </LineChart>
        ) : (
          <BarChart data={chart.data}>
            {common}
            <Bar dataKey="value" name={chart.label} fill="#3b82f6" />
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
