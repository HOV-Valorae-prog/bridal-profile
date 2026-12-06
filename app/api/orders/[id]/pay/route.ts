import { NextResponse } from "next/server";
import { getOrder, saveOrder, txnRefUsed } from "@/lib/store";
import { safeEqual } from "@/lib/ids";
import { emailAdminNewPayment } from "@/lib/email";
import { siteUrl } from "@/lib/site";

export const runtime = "nodejs";
const METHODS = ["RAAST", "JazzCash", "Easypaisa", "Bank transfer", "Other"];

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const o = await getOrder(id);
  if (!o || !safeEqual(String(body.k ?? ""), o.token)) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  if (o.status === "paid") return NextResponse.json({ status: o.status });

  const txnRef = String(body.txnRef ?? "").trim().replace(/\s+/g, "").slice(0, 40);
  const method = METHODS.includes(body.method) ? String(body.method) : "Other";
  const payerName = String(body.payerName ?? "").trim().slice(0, 80);
  if (txnRef.length < 6) return NextResponse.json({ error: "Please enter the full Transaction ID from your receipt." }, { status: 400 });
  if (!payerName) return NextResponse.json({ error: "Please enter the name on the account you paid from." }, { status: 400 });
  if (await txnRefUsed(txnRef, o.id)) return NextResponse.json({ error: "This Transaction ID has already been used." }, { status: 409 });

  o.status = "submitted";
  o.txnRef = txnRef;
  o.payMethod = method;
  o.payerName = payerName;
  o.submittedAt = new Date().toISOString();
  o.note = null;
  await saveOrder(o);
  await emailAdminNewPayment(o.id, o.amount, txnRef, method, `${siteUrl(req)}/admin`);
  return NextResponse.json({ status: o.status });
}
