import { auth } from "@/auth";
import { parseCsv } from "@/lib/csv";
import { deleteUpload, getUpload, saveUpload } from "@/lib/uploads";

// the demo account is shared by everyone, so it cannot keep private files
async function owner() {
  const id = (await auth())?.user?.id;
  return id && !id.startsWith("demo") ? id : null;
}

const denied = () => Response.json({ error: "Log in with your own account to upload." }, { status: 403 });

export async function GET() {
  const user = await owner();
  if (!user) return denied();
  const upload = await getUpload(user);
  return Response.json(upload ? { file: upload.file, columns: upload.columns, count: upload.rows.length } : {});
}

export async function POST(request: Request) {
  const user = await owner();
  if (!user) return denied();
  try {
    const { file, text } = await request.json();
    if (typeof file !== "string" || typeof text !== "string" || text.length > 1_000_000) {
      return Response.json({ error: "Choose a CSV file under 1 MB." }, { status: 400 });
    }
    let data;
    try {
      data = parseCsv(text);
    } catch (error) {
      return Response.json({ error: (error as Error).message }, { status: 400 });
    }
    await saveUpload(user, { file: file.slice(0, 100), ...data });
    return Response.json({ file, columns: data.columns, count: data.rows.length });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Upload failed. Try again." }, { status: 500 });
  }
}

export async function DELETE() {
  const user = await owner();
  if (!user) return denied();
  await deleteUpload(user);
  return Response.json({});
}
