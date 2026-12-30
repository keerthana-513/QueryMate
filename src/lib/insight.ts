const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";

// only the question and the result go to the model, so it has nothing else to quote
export function insightPrompt(question: string, columns: string[], rows: unknown[][]) {
  return `Write 2 short lines of insight in plain English about this query result.
Use only the data below. Do not guess reasons, trends or numbers that are not there.
No markdown.
Question: ${question}
Columns: ${JSON.stringify(columns)}
Rows: ${JSON.stringify(rows.slice(0, 100))}`;
}

export async function writeInsight(question: string, columns: string[], rows: unknown[][]) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
    {
      method: "POST",
      signal: AbortSignal.timeout(30000),
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": process.env.GEMINI_API_KEY ?? "",
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: insightPrompt(question, columns, rows).slice(0, 8000) }] }],
      }),
    },
  );
  if (!res.ok) throw new Error(`Gemini error ${res.status}`);
  const data = await res.json();
  return String(data.candidates[0].content.parts[0].text).trim();
}
