import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/ids";
import { deleteFeedback, listFeedback } from "@/lib/feedback";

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
