import { tooMany } from "@/lib/limit";
import pg from "pg";
import { auth } from "@/auth";
import { getUpload } from "@/lib/uploads";
import { getSchema, runQuery } from "@/lib/db";
import { BlockedError } from "@/lib/guard";
import { generateSql } from "@/lib/gemini";
import { withRetry } from "@/lib/retry";

export async function POST(request: Request) {
  let sql = "";
  try {
    if (await tooMany(request)) {
      return Response.json({ error: "Too many questions. Wait a minute and try again." }, { status: 429 });
    }
    const { question, previous, mine } = await request.json();
    if (typeof question !== "string" || !question.trim() || question.length > 500) {
      return Response.json({ error: "Type a question (max 500 characters)." }, { status: 400 });
    }

    // previous comes from the browser, so check its type and size
    const context =
      typeof previous?.question === "string" && typeof previous?.sql === "string"
        ? { question: previous.question.slice(0, 500), sql: previous.sql.slice(0, 2000) }
        : undefined;

    // "mine" = ask about the uploaded file. The owner comes from the login, never from the browser
    const owner = mine ? (await auth())?.user?.id : undefined;
    const upload = owner ? await getUpload(owner) : null;
    if (mine && !upload) return Response.json({ error: "Upload a CSV file first." }, { status: 400 });

    const schema = upload
      ? `my_data(${upload.columns.map((c) => `${c.name} ${c.type}`).join(", ")})`
      : await getSchema();
    const { result, ...answer } = await withRetry(
      (failed) => generateSql(question, schema, failed, context),
      (query) => {
        sql = query; // remember it for the error reply
        return runQuery(query, upload ?? undefined);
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
