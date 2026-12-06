import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/ids";
import { deleteOrder, getOrder, saveOrder } from "@/lib/store";
import { buildReport } from "@/lib/engine";
import { personalise } from "@/lib/ai";
import { emailReportReady } from "@/lib/email";
import { siteUrl } from "@/lib/site";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdmin(req)) return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const o = await getOrder(id);
  if (!o) return NextResponse.json({ error: "Order not found." }, { status: 404 });

  if (body.action === "delete") {
    if (o.status === "paid") return NextResponse.json({ error: "Paid orders can't be deleted." }, { status: 400 });
    await deleteOrder(o.id);
    return NextResponse.json({ ok: true, status: "deleted" });
  }
  if (body.action === "reject") {
    o.status = "rejected";
    o.note = String(body.note ?? "We couldn't find this payment. Please check the Transaction ID and amount.").slice(0, 300);
    await saveOrder(o);
    return NextResponse.json({ ok: true, status: o.status });
  }
  if (body.action !== "approve") return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  if (o.status === "paid" && o.report) return NextResponse.json({ ok: true, status: o.status });

  const base = buildReport(o.profile);
  o.report = await personalise(base, o.name.split(" ")[0]);
  o.status = "paid";
  o.paidAt = new Date().toISOString();
  o.note = null;
  await saveOrder(o);
  const link = `${siteUrl(req)}/r/${o.id}?k=${o.token}`;
  const emailed = o.email ? await emailReportReady(o.email, o.name.split(" ")[0], link) : false;
  return NextResponse.json({ ok: true, status: o.status, link, emailed, aiWritten: !!o.report.aiWritten });
}
