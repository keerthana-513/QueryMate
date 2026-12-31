import { auth } from "@/auth";
import { pool } from "./users";

const PER_MINUTE = 20; // one question uses 2 AI calls, so about 10 questions

// counts AI calls in the database, so it also works with many servers (Vercel)
export async function tooMany(request: Request) {
  let owner = (await auth())?.user?.id ?? "unknown";
  // everyone shares the demo account, so separate demo visitors by IP address
  if (owner.startsWith("demo")) owner += `:${request.headers.get("x-forwarded-for") ?? ""}`;

  const { rows } = await pool.query(
    `INSERT INTO app.usage (owner, minute, calls) VALUES ($1, date_trunc('minute', now()), 1)
     ON CONFLICT (owner) DO UPDATE SET
       calls = CASE WHEN app.usage.minute = EXCLUDED.minute THEN app.usage.calls + 1 ELSE 1 END,
       minute = EXCLUDED.minute
     RETURNING calls`,
    [owner],
  );
  return rows[0].calls > PER_MINUTE;
}
