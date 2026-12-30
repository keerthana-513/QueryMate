import Papa from "papaparse";

export type Column = { name: string; type: "numeric" | "date" | "text" };

const isDate = (v: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v);

// turn CSV text into safe column names, column types and row objects
export function parseCsv(text: string) {
  const [header, ...lines] = Papa.parse<string[]>(text.trim(), { skipEmptyLines: true }).data;
  if (!header || !lines.length) throw new Error("The file needs a header row and data.");
  if (header.length > 30 || lines.length > 5000) throw new Error("Limit: 30 columns and 5000 rows.");

  // only letters, numbers and _ so a header can never become SQL
  const names: string[] = [];
  for (const title of header) {
    let base = title.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").slice(0, 40) || "col";
    if (/^\d/.test(base)) base = `c_${base}`;
    let name = base;
    for (let n = 2; names.includes(name); n++) name = `${base}_${n}`;
    names.push(name);
  }

  const columns: Column[] = names.map((name, i) => {
    const values = lines.map((line) => line[i]?.trim() ?? "").filter(Boolean);
    const all = (test: (v: string) => boolean) => values.length > 0 && values.every(test);
    const type = all((v) => /^-?\d+(\.\d+)?$/.test(v)) ? "numeric" : all(isDate) ? "date" : "text";
    return { name, type };
  });

  const rows = lines.map((line) =>
    Object.fromEntries(names.map((name, i) => [name, line[i]?.trim() || null])), // empty = NULL
  );
  return { columns, rows };
}
