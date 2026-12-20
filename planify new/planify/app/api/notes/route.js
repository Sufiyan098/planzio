import fs from "fs/promises";
import path from "path";
import legacyNotes from "@/data/notes.json";
import { getDatabase } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

// Vercel functions can only write to /tmp (ephemeral). Locally we use data/.
const DATA_DIR = process.env.VERCEL
  ? path.join("/tmp", "planify")
  : path.join(process.cwd(), "data");

const LOCAL_NOTES_PATH = path.join(DATA_DIR, "notes.json");

async function readLocalNotes() {
  try {
    const raw = await fs.readFile(LOCAL_NOTES_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return { ...legacyNotes };
  }
}

async function writeLocalNotes(notes) {
  await fs.mkdir(path.dirname(LOCAL_NOTES_PATH), { recursive: true });
  await fs.writeFile(LOCAL_NOTES_PATH, JSON.stringify(notes, null, 2), "utf8");
}

async function seedLegacyNotes(collection) {
  if ((await collection.estimatedDocumentCount()) > 0) return;

  const notes = Object.entries(legacyNotes);
  if (notes.length === 0) return;

  await collection.bulkWrite(
    notes.map(([date, content]) => ({
      updateOne: {
        filter: { _id: date },
        update: { $setOnInsert: { date, content } },
        upsert: true,
      },
    })),
    { ordered: false }
  );
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date");

  if (!date) {
    return Response.json({ error: "Date is required" }, { status: 400 });
  }

  try {
    const db = await getDatabase();
    const collection = db.collection("notes");
    await seedLegacyNotes(collection);
    const note = await collection.findOne({ _id: date }, { projection: { _id: 0, content: 1 } });
    return Response.json({ note: note?.content || "" });
  } catch {
    const notes = await readLocalNotes();
    return Response.json({ note: notes[date] || "" });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { content, date } = body;

    if (!date) {
      return Response.json({ error: "Date is required" }, { status: 400 });
    }

    try {
      const db = await getDatabase();
      const collection = db.collection("notes");
      await seedLegacyNotes(collection);
      await collection.updateOne(
        { _id: date },
        { $set: { content: content || "", updatedAt: new Date() } },
        { upsert: true }
      );
    } catch {
      const notes = await readLocalNotes();
      notes[date] = content || "";
      await writeLocalNotes(notes);
    }

    return Response.json({ success: true });
  } catch (error) {
    console.error("Error saving notes:", error);
    return Response.json({ error: "Failed to save notes" }, { status: 500 });
  }
}
