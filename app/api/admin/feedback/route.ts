import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/ids";
import { deleteFeedback, listFeedback, setFeatured } from "@/lib/feedback";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!isAdmin(req)) return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  return NextResponse.json({ feedback: await listFeedback() });
}

export async function DELETE(req: Request) {
  if (!isAdmin(req)) return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!id) return NextResponse.json({ error: "Missing id." }, { status: 400 });
  await deleteFeedback(id);
  return NextResponse.json({ ok: true });
}

// PATCH /api/admin/feedback?id=FB-…  { featured: true|false }
export async function PATCH(req: Request) {
  if (!isAdmin(req)) return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  const id = new URL(req.url).searchParams.get("id") ?? "";
  const b = await req.json().catch(() => ({}));
  if (!id || typeof b.featured !== "boolean") return NextResponse.json({ error: "Missing id or featured." }, { status: 400 });
  await setFeatured(id, b.featured);
  return NextResponse.json({ ok: true });
}
