import "server-only";
// Feedback & contact messages from customers, shown in /admin.
import { neon } from "@neondatabase/serverless";
import { promises as fs } from "fs";
import path from "path";

export type FeedbackKind = "result" | "report" | "contact" | "landing";
export interface Feedback {
  id: string;
  createdAt: string;
  kind: FeedbackKind;
  rating: number | null;
  message: string;
  name: string;
  reply: string; // email or WhatsApp to reply to (contact form)
  orderId: string | null;
  topic?: string; // landing enquiries: Investor, Government, Boutique…
  org?: string;
  shareOk?: boolean;  // bride agreed her words may be shown on the site
  featured?: boolean; // admin chose to show it in the footer carousel
}

const url = process.env.DATABASE_URL;
const sql = url ? neon(url) : null;
let ready: Promise<void> | null = null;
function ensureTable() {
  if (!sql) return Promise.resolve();
  ready ??= (async () => {
    await sql`CREATE TABLE IF NOT EXISTS feedback (
      id TEXT PRIMARY KEY,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      data JSONB NOT NULL
    )`;
  })();
  return ready;
}
function assertStorage() {
  if (!sql && process.env.NODE_ENV === "production" && !process.env.ALLOW_FILE_STORE)
    throw new Error("Database is not configured (DATABASE_URL missing).");
}

const FILE = path.join(process.cwd(), ".data", "feedback.json");
async function readFile(): Promise<Feedback[]> {
  try { return JSON.parse(await fs.readFile(FILE, "utf8")); } catch { return []; }
}
async function writeFile(all: Feedback[]) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(all, null, 2));
}

export async function saveFeedback(f: Feedback) {
  assertStorage();
  if (sql) {
    await ensureTable();
    await sql`INSERT INTO feedback (id, created_at, data) VALUES (${f.id}, ${f.createdAt}, ${JSON.stringify(f)})`;
    return;
  }
  const all = await readFile();
  all.unshift(f);
  await writeFile(all);
}

export async function listFeedback(limit = 300): Promise<Feedback[]> {
  assertStorage();
  if (sql) {
    await ensureTable();
    const rows = await sql`SELECT data FROM feedback ORDER BY created_at DESC LIMIT ${limit}`;
    return rows.map((r) => r.data as Feedback);
  }
  return (await readFile()).slice(0, limit);
}

export async function deleteFeedback(id: string) {
  assertStorage();
  if (sql) {
    await ensureTable();
    await sql`DELETE FROM feedback WHERE id = ${id}`;
    return;
  }
  await writeFile((await readFile()).filter((f) => f.id !== id));
}

/** Show or hide a feedback message in the public footer carousel. */
export async function setFeatured(id: string, featured: boolean) {
  assertStorage();
  if (sql) {
    await ensureTable();
    await sql`UPDATE feedback SET data = jsonb_set(data, '{featured}', to_jsonb(${featured}::boolean)) WHERE id = ${id}`;
    return;
  }
  const all = await readFile();
  const f = all.find((x) => x.id === id);
  if (f) f.featured = featured;
  await writeFile(all);
}

/** Feedback the admin approved for the public carousel. */
export async function listFeatured(limit = 30): Promise<Feedback[]> {
  if (!sql && process.env.NODE_ENV === "production" && !process.env.ALLOW_FILE_STORE) return [];
  if (sql) {
    await ensureTable();
    const rows = await sql`SELECT data FROM feedback WHERE data->>'featured' = 'true' ORDER BY created_at DESC LIMIT ${limit}`;
    return rows.map((r) => r.data as Feedback);
  }
  return (await readFile()).filter((f) => f.featured).slice(0, limit);
}
