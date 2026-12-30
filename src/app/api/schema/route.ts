import { connection } from "next/server";
import { exploreSchema } from "@/lib/db";

export async function GET() {
  await connection(); // read the database on each request, not at build time
  try {
    return Response.json({ tables: await exploreSchema() });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Could not load the schema." }, { status: 500 });
  }
}
