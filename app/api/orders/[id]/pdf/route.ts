import { getOrder } from "@/lib/store";
import { safeEqual } from "@/lib/ids";
import { buildReportPdf } from "@/lib/pdf";

export const runtime = "nodejs";

// GET /api/orders/:id/pdf?k=token  → the paid report as a downloadable PDF.
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const url = new URL(req.url);
  const k = url.searchParams.get("k") ?? "";
  const o = await getOrder(id);
  if (!o || !safeEqual(k, o.token)) return new Response("Not found", { status: 404 });
  if (o.status !== "paid" || !o.report) return new Response("This report isn't unlocked yet.", { status: 403 });
  const bytes = await buildReportPdf(o.report, o.name, o.id);
  const first = o.name.split(/\s+/)[0].replace(/[^A-Za-z0-9]/g, "") || "Bride";
  const file = `Bridal-Style-Report-${first}-${o.id}.pdf`;
  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${url.searchParams.get("view") ? "inline" : "attachment"}; filename="${file}"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
