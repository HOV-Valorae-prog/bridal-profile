// Public: feedback the admin chose to show in the footer carousel.
// Only the first name, rating and message are shared.
import { NextResponse } from "next/server";
import { listFeatured } from "@/lib/feedback";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const items = (await listFeatured()).filter((f) => f.message).map((f) => ({
      id: f.id,
      name: (f.name || "").trim().split(/\s+/)[0] || "A bride",
      rating: f.rating,
      message: f.message.length > 220 ? f.message.slice(0, 217).trimEnd() + "…" : f.message,
    }));
    return NextResponse.json({ items }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("testimonials", e);
    return NextResponse.json({ items: [] });
  }
}
