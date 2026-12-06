import { NextResponse } from "next/server";
import { getOrder } from "@/lib/store";
import { safeEqual } from "@/lib/ids";
import { payDetails } from "@/lib/payments";
import { freePreview } from "@/lib/engine";

export const runtime = "nodejs";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const k = new URL(req.url).searchParams.get("k") ?? "";
  const o = await getOrder(id);
  if (!o || !safeEqual(k, o.token)) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  return NextResponse.json({
    id: o.id,
    name: o.name,
    status: o.status,
    amount: o.amount,
    discountCode: o.discountCode,
    txnRef: o.txnRef,
    note: o.status === "rejected" ? o.note : null,
    preview: freePreview(o.profile),
    pay: o.status === "paid" ? null : payDetails(),
    emailEnabled: !!(process.env.RESEND_API_KEY && process.env.EMAIL_FROM),
  });
}
