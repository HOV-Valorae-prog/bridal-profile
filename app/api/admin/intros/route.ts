import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { isAdmin } from "@/lib/ids";
import { deleteIntro, listIntros, saveIntro, type Intro, type IntroStatus } from "@/lib/pilot";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STATUSES: IntroStatus[] = ["introduced", "visited", "ordered", "lost"];
const clip = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);
const num = (v: unknown) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : null; };

export async function GET(req: Request) {
  if (!isAdmin(req)) return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  return NextResponse.json({ intros: await listIntros() });
}

// POST { id?, bride, boutique, status, advance?, commissionPct?, note?, date? }  (with id = update)
export async function POST(req: Request) {
  if (!isAdmin(req)) return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  const b = await req.json().catch(() => null);
  if (!b) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const bride = clip(b.bride, 80), boutique = clip(b.boutique, 80);
  if (!bride || !boutique) return NextResponse.json({ error: "Add the bride and the boutique." }, { status: 400 });
  const status: IntroStatus = STATUSES.includes(b.status) ? b.status : "introduced";
  const existing = b.id ? (await listIntros()).find((i) => i.id === b.id) : undefined;
  const date = b.date && !Number.isNaN(Date.parse(b.date)) ? new Date(b.date).toISOString() : null;
  const intro: Intro = {
    id: existing?.id ?? "IN-" + randomBytes(4).toString("hex").toUpperCase(),
    createdAt: date ?? existing?.createdAt ?? new Date().toISOString(),
    bride, boutique, status,
    advance: num(b.advance), commissionPct: num(b.commissionPct),
    note: clip(b.note, 300),
  };
  await saveIntro(intro);
  return NextResponse.json({ intro });
}

export async function DELETE(req: Request) {
  if (!isAdmin(req)) return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!id) return NextResponse.json({ error: "Missing id." }, { status: 400 });
  await deleteIntro(id);
  return NextResponse.json({ ok: true });
}
