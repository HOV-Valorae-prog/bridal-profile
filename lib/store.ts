import "server-only";
// Order storage. Uses Postgres (Neon, via Vercel Marketplace) when
// DATABASE_URL is set; otherwise a local JSON file for development.
import { neon } from "@neondatabase/serverless";
import { promises as fs } from "fs";
import path from "path";
import type { CleanProfile } from "./profile";
import type { Report } from "./engine";

export type OrderStatus = "awaiting_payment" | "submitted" | "paid" | "rejected";

export interface Order {
  id: string;
  token: string;
  createdAt: string;
  name: string;
  email: string;
  phone: string;
  profile: CleanProfile;
  amount: number;
  discountCode: string | null;
  status: OrderStatus;
  payMethod: string | null;
  txnRef: string | null;
  payerName: string | null;
  submittedAt: string | null;
  paidAt: string | null;
  note: string | null;
  report: Report | null;
}

const url = process.env.DATABASE_URL;
const sql = url ? neon(url) : null;
let ready: Promise<void> | null = null;

function ensureTable() {
  if (!sql) return Promise.resolve();
  ready ??= (async () => {
    await sql`CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      status TEXT NOT NULL,
      email TEXT NOT NULL,
      data JSONB NOT NULL
    )`;
    await sql`CREATE INDEX IF NOT EXISTS orders_status_idx ON orders (status, created_at DESC)`;
  })();
  return ready;
}

// ---- file fallback (local dev only) ----
const FILE = path.join(process.cwd(), ".data", "orders.json");
async function readFile(): Promise<Record<string, Order>> {
  try { return JSON.parse(await fs.readFile(FILE, "utf8")); } catch { return {}; }
}
async function writeFile(all: Record<string, Order>) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(all, null, 2));
}
function assertStorage() {
  // In production a real database is required on every host; the JSON file
  // is only for local testing (set ALLOW_FILE_STORE=1 to use it).
  if (!sql && process.env.NODE_ENV === "production" && !process.env.ALLOW_FILE_STORE)
    throw new Error("Database is not configured (DATABASE_URL missing).");
}

export async function saveOrder(o: Order): Promise<void> {
  assertStorage();
  if (sql) {
    await ensureTable();
    await sql`INSERT INTO orders (id, created_at, status, email, data)
      VALUES (${o.id}, ${o.createdAt}, ${o.status}, ${o.email}, ${JSON.stringify(o)})
      ON CONFLICT (id) DO UPDATE SET status = EXCLUDED.status, email = EXCLUDED.email, data = EXCLUDED.data`;
    return;
  }
  const all = await readFile();
  all[o.id] = o;
  await writeFile(all);
}

export async function getOrder(id: string): Promise<Order | null> {
  assertStorage();
  if (sql) {
    await ensureTable();
    const rows = await sql`SELECT data FROM orders WHERE id = ${id}`;
    return rows[0] ? (rows[0].data as Order) : null;
  }
  return (await readFile())[id] ?? null;
}

export async function listOrders(status?: OrderStatus, limit = 200): Promise<Order[]> {
  assertStorage();
  if (sql) {
    await ensureTable();
    const rows = status
      ? await sql`SELECT data FROM orders WHERE status = ${status} ORDER BY created_at DESC LIMIT ${limit}`
      : await sql`SELECT data FROM orders ORDER BY created_at DESC LIMIT ${limit}`;
    return rows.map((r) => r.data as Order);
  }
  return Object.values(await readFile())
    .filter((o) => !status || o.status === status)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}

/** True if this transaction reference was already used on another order. */
export async function txnRefUsed(ref: string, exceptId: string): Promise<boolean> {
  const norm = ref.trim().toUpperCase();
  if (sql) {
    await ensureTable();
    const rows = await sql`SELECT id FROM orders WHERE upper(data->>'txnRef') = ${norm} AND id <> ${exceptId} LIMIT 1`;
    return rows.length > 0;
  }
  return Object.values(await readFile()).some((o) => o.id !== exceptId && o.txnRef?.toUpperCase() === norm);
}

export async function deleteOrder(id: string): Promise<void> {
  assertStorage();
  if (sql) {
    await ensureTable();
    await sql`DELETE FROM orders WHERE id = ${id}`;
    return;
  }
  const all = await readFile();
  delete all[id];
  await writeFile(all);
}

/** Light rows for pilot statistics (no report bodies). */
export interface OrderSummary { createdAt: string; status: OrderStatus; email: string; events: string[]; bodyKey: string; undertone: string }
export async function listOrderSummaries(): Promise<OrderSummary[]> {
  assertStorage();
  if (sql) {
    await ensureTable();
    const rows = await sql`SELECT created_at, status, email, data->'profile'->'events' AS events,
      data->'profile'->>'bodyKey' AS body, data->'profile'->'skin'->>'undertone' AS tone
      FROM orders ORDER BY created_at DESC LIMIT 20000`;
    return rows.map((r) => ({
      createdAt: new Date(r.created_at as string).toISOString(), status: r.status as OrderStatus, email: String(r.email ?? ""),
      events: Array.isArray(r.events) ? (r.events as string[]) : [], bodyKey: String(r.body ?? ""), undertone: String(r.tone ?? ""),
    }));
  }
  return Object.values(await readFile()).map((o) => ({
    createdAt: o.createdAt, status: o.status, email: o.email, events: o.profile?.events ?? [],
    bodyKey: o.profile?.bodyKey ?? "", undertone: o.profile?.skin?.undertone ?? "",
  }));
}
