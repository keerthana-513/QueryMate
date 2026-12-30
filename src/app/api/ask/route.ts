import { getSchema, runQuery } from "@/lib/db";
import { BlockedError } from "@/lib/guard";
import { generateSql } from "@/lib/gemini";

export async function POST(request: Request) {
  let sql = "";
  try {
    const { question } = await request.json();
    if (typeof question !== "string" || !question.trim() || question.length > 500) {
      return Response.json({ error: "Type a question (max 500 characters)." }, { status: 400 });
    }

    const answer = await generateSql(question, await getSchema());
    sql = answer.sql;
    if (!sql) return Response.json({ error: answer.explanation }, { status: 400 });

    return Response.json({ ...answer, ...(await runQuery(sql)) });
  } catch (error) {
    console.error(error); // full error shows in the terminal
    if (error instanceof BlockedError) {
      return Response.json({ error: `Blocked: ${error.message}`, sql }, { status: 400 });
    }
    const message = sql ? "The query failed. Try rewording." : "Something went wrong. Try again.";
    return Response.json({ error: message, sql }, { status: 500 });
  }
}
