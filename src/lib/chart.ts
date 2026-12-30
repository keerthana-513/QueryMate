const isNumber = (v: unknown) => v !== null && v !== "" && !isNaN(Number(v));

// decide from the result: which column is the label, which is the value, line or bar
export function pickChart(columns: string[], rows: unknown[][]) {
  if (rows.length < 2) return null; // one value needs no chart
  const numeric = columns.map((_, i) => rows.every((row) => isNumber(row[i])));
  const x = numeric.indexOf(false); // first text column
  let y = -1; // last number column that is not an id
  columns.forEach((name, i) => {
    if (numeric[i] && !/(^|_)id$/i.test(name)) y = i;
  });
  if (x < 0 || y < 0) return null;

  const isDate = rows.every((row) => /^\d{4}-\d{2}/.test(String(row[x])));
  return {
    type: isDate ? "line" : "bar",
    label: columns[y],
    data: rows.map((row) => ({ name: String(row[x]), value: Number(row[y]) })),
  };
}
