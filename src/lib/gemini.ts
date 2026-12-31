import type { Failed } from "./retry";

export type Previous = { question: string; sql: string };

const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";

export async function generateSql(question: string, schema: string, failed?: Failed, previous?: Previous) {
  // the last question and SQL, so "only Chennai" makes sense
  const context = previous
    ? `\nPrevious question: ${previous.question}\nPrevious SQL: ${previous.sql}\nIf the new question is a follow-up, build on them. Otherwise ignore them.`
    : "";
  // on a retry, show the model its wrong query and the database error
  const fix = failed
    ? `\nYour last query failed. Fix it.\nQuery: ${failed.sql}\nError: ${failed.error}`
    : "";
  const prompt = `You write PostgreSQL queries.
Schema:
${schema}
${schema.startsWith("my_data") ? "" : "Notes: orders.status is 'delivered' or 'cancelled'. Sales = quantity * unit_price of delivered orders."}
For monthly results, return the month as text: to_char(order_date, 'YYYY-MM').
Write one SELECT query for the question. Explain it in one simple sentence.
If the schema cannot answer it, or it asks to change data, return an empty sql and say why.
If the question can mean different things, or says "best" without saying by what (by sales or by order count?), return an empty sql, put a short question in clarify and 2 or 3 choices in options.
Do not ask when the meaning is clear. "Top" customers or products means by sales.${context}
Question: ${question}${fix}`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
    {
      method: "POST",
      signal: AbortSignal.timeout(30000), // give up after 30 seconds
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": process.env.GEMINI_API_KEY ?? "",
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        // force the reply to be JSON: { sql, explanation }
        generationConfig: {
          responseFormat: {
            text: {
              mimeType: "APPLICATION_JSON",
              schema: {
                type: "object",
                properties: {
                  sql: { type: "string" },
                  explanation: { type: "string" },
                  clarify: { type: "string" },
                  options: { type: "array", items: { type: "string" } },
                },
                required: ["sql", "explanation"],
              },
            },
          },
        },
      }),
    },
  );

  if (!res.ok) throw new Error(`Gemini error ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = await res.json();
  return JSON.parse(data.candidates[0].content.parts[0].text) as {
    sql: string;
    explanation: string;
    clarify?: string;
    options?: string[];
  };
}
