import { tooMany } from "@/lib/limit";
import { writeInsight } from "@/lib/insight";

export async function POST(request: Request) {
  try {
    if (await tooMany(request)) {
      return Response.json({ error: "Too many questions. Wait a minute and try again." }, { status: 429 });
    }
    const { question, columns, rows } = await request.json();
    if (typeof question !== "string" || !Array.isArray(columns) || !Array.isArray(rows) || !rows.length) {
      return Response.json({ error: "Nothing to explain." }, { status: 400 });
    }
    return Response.json({ insight: await writeInsight(question, columns, rows) });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Insight not available right now." }, { status: 500 });
  }
}
