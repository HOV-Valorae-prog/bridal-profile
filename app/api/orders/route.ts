import { NextResponse } from "next/server";
import { cleanProfile } from "@/lib/profile";
import { priceFor } from "@/lib/payments";
import { orderId, secretToken } from "@/lib/ids";
import { saveOrder, type Order } from "@/lib/store";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    if (!body) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    const profile = cleanProfile(body.profile);
    const name = String(body.name ?? "").trim().slice(0, 80);
    const email = String(body.email ?? "").trim().toLowerCase().slice(0, 120);
    const phone = String(body.phone ?? "").replace(/[^\d+]/g, "").slice(0, 16);
    if (!name) return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
    if (email && !EMAIL_RE.test(email)) return NextResponse.json({ error: "That email doesn't look right." }, { status: 400 });
    if (phone && phone.replace(/\D/g, "").length < 10) return NextResponse.json({ error: "That WhatsApp number looks too short — check it or leave it blank." }, { status: 400 });

    const { amount, code } = priceFor(body.code);
    if (body.code && !code) return NextResponse.json({ error: "That discount code isn't valid." }, { status: 400 });

    const order: Order = {
      id: orderId(),
      token: secretToken(),
      createdAt: new Date().toISOString(),
      name, email, phone, profile, amount,
      discountCode: code,
      status: "awaiting_payment",
      payMethod: null, txnRef: null, payerName: null,
      submittedAt: null, paidAt: null, note: null, report: null,
    };
    await saveOrder(order);
    return NextResponse.json({ id: order.id, token: order.token, amount });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Something went wrong.";
    console.error("create order", e);
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
