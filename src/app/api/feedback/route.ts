import { auth } from "@/auth";
import { pool } from "@/lib/users";

export async function POST(request: Request) {
  try {
    const owner = (await auth())?.user?.id;
    const { question, sql, good } = await request.json();
    if (!owner || typeof question !== "string" || typeof sql !== "string" || typeof good !== "boolean") {
      return Response.json({ error: "Invalid feedback." }, { status: 400 });
    }
    await pool.query("INSERT INTO app.feedback (owner, question, sql, good) VALUES ($1, $2, $3, $4)", [
      owner,
      question.slice(0, 500),
      sql.slice(0, 2000),
      good,
    ]);
    return Response.json({});
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Could not save feedback." }, { status: 500 });
  }
}
