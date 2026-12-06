import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/ids";
import { listOrders, type OrderStatus } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!isAdmin(req)) return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  const s = new URL(req.url).searchParams.get("status") as OrderStatus | null;
  const orders = await listOrders(s ?? undefined);
  return NextResponse.json({
    orders: orders.map((o) => ({
      id: o.id, createdAt: o.createdAt, name: o.name, email: o.email, phone: o.phone,
      amount: o.amount, discountCode: o.discountCode, status: o.status, payMethod: o.payMethod,
      txnRef: o.txnRef, payerName: o.payerName, submittedAt: o.submittedAt, paidAt: o.paidAt, note: o.note,
      reportLink: o.status === "paid" ? `/r/${o.id}?k=${o.token}` : null,
    })),
  });
}
