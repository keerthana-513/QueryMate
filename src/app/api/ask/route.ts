import pg from "pg";
import { getSchema, runQuery } from "@/lib/db";
import { BlockedError } from "@/lib/guard";
import { generateSql } from "@/lib/gemini";
import { withRetry } from "@/lib/retry";

export async function POST(request: Request) {
  let sql = "";
  try {
    const { question, previous } = await request.json();
    if (typeof question !== "string" || !question.trim() || question.length > 500) {
      return Response.json({ error: "Type a question (max 500 characters)." }, { status: 400 });
    }

    // previous comes from the browser, so check its type and size
    const context =
      typeof previous?.question === "string" && typeof previous?.sql === "string"
        ? { question: previous.question.slice(0, 500), sql: previous.sql.slice(0, 2000) }
        : undefined;

    const schema = await getSchema();
    const { result, ...answer } = await withRetry(
      (failed) => generateSql(question, schema, failed, context),
      (query) => {
        sql = query; // remember it for the error reply
        return runQuery(query);
      },
      // retry database errors only; blocked queries are never retried
      (error) => error instanceof pg.DatabaseError,
    );
    // unclear question: ask the user back instead of guessing
    if (!result && answer.clarify) {
      return Response.json({ clarify: answer.clarify, options: answer.options ?? [] });
    }
    if (!result) return Response.json({ error: answer.explanation }, { status: 400 });

    return Response.json({ ...answer, ...result });
  } catch (error) {
    console.error(error); // full error shows in the terminal
    if (error instanceof BlockedError) {
      return Response.json({ error: `Blocked: ${error.message}`, sql }, { status: 400 });
    }
    const message = sql ? "The query failed. Try rewording." : "Something went wrong. Try again.";
    return Response.json({ error: message, sql }, { status: 500 });
  }
}
