import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { saveFeedback, type FeedbackKind } from "@/lib/feedback";

export const runtime = "nodejs";

// Light spam protection: max 5 messages per visitor per 10 minutes.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > 5;
}

// The separate landing site posts its feedback here, so allow cross-site calls.
// This endpoint is public and uses no cookies, so allowing any origin is safe.
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}

export async function POST(req: Request) {
  const res = await handle(req);
  for (const [k, v] of Object.entries(CORS)) res.headers.set(k, v);
  return res;
}

async function handle(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  if (b.website) return NextResponse.json({ ok: true }); // honeypot field filled by bots
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "anon";
  if (limited(ip)) return NextResponse.json({ error: "Too many messages — please try again a little later." }, { status: 429 });

  const kind: FeedbackKind = ["result", "report", "contact", "landing"].includes(b.kind) ? b.kind : "result";
  const rating = Number.isInteger(b.rating) && b.rating >= 1 && b.rating <= 5 ? b.rating : null;
  const message = String(b.message ?? "").trim().slice(0, 2000);
  const name = String(b.name ?? "").trim().slice(0, 80);
  const reply = String(b.reply ?? "").trim().slice(0, 120);
  const shareOk = b.share === true && (kind === "result" || kind === "report");
  const topic = String(b.topic ?? "").trim().slice(0, 60);
  const org = String(b.org ?? "").trim().slice(0, 120);
  const orderId = /^BP-[A-Z0-9]{4,12}$/.test(String(b.orderId ?? "")) ? String(b.orderId) : null;
  if (!rating && !message) return NextResponse.json({ error: "Please choose a rating or write a few words." }, { status: 400 });
  if (kind === "contact" && !message) return NextResponse.json({ error: "Please write your message." }, { status: 400 });

  try {
    await saveFeedback({
      id: "FB-" + randomBytes(5).toString("hex").toUpperCase(),
      createdAt: new Date().toISOString(),
      kind, rating, message, name, reply, orderId,
      ...(topic ? { topic } : {}), ...(org ? { org } : {}),
      ...(shareOk ? { shareOk: true } : {}),
    });
  } catch (e) {
    console.error("feedback", e);
    return NextResponse.json({ error: "Couldn't send right now — please try again." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
