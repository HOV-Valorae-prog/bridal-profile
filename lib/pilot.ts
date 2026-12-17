import "server-only";
// Pilot introductions log: brides the team introduced to a boutique, and what came of it.
// Entered by hand in /admin → Pilot numbers (the app can't see what happens at the boutique).
import { neon } from "@neondatabase/serverless";
import { promises as fs } from "fs";
import path from "path";

export type IntroStatus = "introduced" | "visited" | "ordered" | "lost";
export interface Intro {
  id: string;
  createdAt: string;
  bride: string;
  boutique: string;
  status: IntroStatus;
  advance: number | null;    // PKR advance paid to the boutique
  commissionPct: number | null; // e.g. 7.5
  note: string;
}

const url = process.env.DATABASE_URL;
const sql = url ? neon(url) : null;
let ready: Promise<void> | null = null;
function ensureTable() {
  if (!sql) return Promise.resolve();
  ready ??= (async () => {
    await sql`CREATE TABLE IF NOT EXISTS intros (id TEXT PRIMARY KEY, created_at TIMESTAMPTZ NOT NULL DEFAULT now(), data JSONB NOT NULL)`;
  })();
  return ready;
}
function assertStorage() {
  if (!sql && process.env.NODE_ENV === "production" && !process.env.ALLOW_FILE_STORE)
    throw new Error("Database is not configured (DATABASE_URL missing).");
}
const FILE = path.join(process.cwd(), ".data", "intros.json");
async function readFile(): Promise<Intro[]> { try { return JSON.parse(await fs.readFile(FILE, "utf8")); } catch { return []; } }
async function writeFile(all: Intro[]) { await fs.mkdir(path.dirname(FILE), { recursive: true }); await fs.writeFile(FILE, JSON.stringify(all, null, 2)); }

export async function listIntros(): Promise<Intro[]> {
  assertStorage();
  if (sql) {
    await ensureTable();
    const rows = await sql`SELECT data FROM intros ORDER BY created_at DESC LIMIT 5000`;
    return rows.map((r) => r.data as Intro);
  }
  return readFile();
}

export async function saveIntro(i: Intro) {
  assertStorage();
  if (sql) {
    await ensureTable();
    await sql`INSERT INTO intros (id, created_at, data) VALUES (${i.id}, ${i.createdAt}, ${JSON.stringify(i)})
      ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data`;
    return;
  }
  const all = (await readFile()).filter((x) => x.id !== i.id);
  all.unshift(i);
  all.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  await writeFile(all);
}

export async function deleteIntro(id: string) {
  assertStorage();
  if (sql) { await ensureTable(); await sql`DELETE FROM intros WHERE id = ${id}`; return; }
  await writeFile((await readFile()).filter((x) => x.id !== id));
}

/** Commission earned on an introduction that became an order. */
export const commissionOf = (i: Intro) =>
  i.status === "ordered" && i.advance ? Math.round((i.advance * (i.commissionPct ?? 0)) / 100) : 0;
