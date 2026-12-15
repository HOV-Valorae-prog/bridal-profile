import { NextResponse } from "next/server";
import { FREE_PILOT, cleanProfile } from "@/lib/profile";
import { buildReport } from "@/lib/engine";
import { personalise } from "@/lib/ai";
import { priceFor } from "@/lib/payments";
import { orderId, secretToken } from "@/lib/ids";
import { saveOrder, type Order } from "@/lib/store";

export const runtime = "nodejs";
export const maxDuration = 120;

// Free pilot: limit report generation to 6 per visitor per hour.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 60 * 60_000);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > 6;
}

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
    if (!EMAIL_RE.test(email)) return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
    if (phone.replace(/\D/g, "").length < 10) return NextResponse.json({ error: "Please enter your WhatsApp number." }, { status: 400 });

    if (FREE_PILOT) {
      const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "anon";
      if (limited(ip)) return NextResponse.json({ error: "You've created several reports already — please try again in an hour." }, { status: 429 });
    }

    const { amount, code } = FREE_PILOT ? { amount: 0, code: null } : priceFor(body.code);
    if (!FREE_PILOT && body.code && !code) return NextResponse.json({ error: "That discount code isn't valid." }, { status: 400 });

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
    if (FREE_PILOT) {
      order.report = await personalise(buildReport(profile), name.split(" ")[0]);
      order.status = "paid";
      order.paidAt = new Date().toISOString();
      order.payMethod = "Free pilot";
    }
    await saveOrder(order);
    return NextResponse.json({ id: order.id, token: order.token, amount, free: FREE_PILOT });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Something went wrong.";
    console.error("create order", e);
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
