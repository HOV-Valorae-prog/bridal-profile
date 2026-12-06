import { NextResponse } from "next/server";
import { priceFor } from "@/lib/payments";

export async function GET(req: Request) {
  const code = new URL(req.url).searchParams.get("code") ?? "";
  const { amount, code: valid } = priceFor(code);
  return NextResponse.json({ valid: !!valid, amount });
}
