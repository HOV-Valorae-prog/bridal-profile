import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/ids";
import { listOrderSummaries } from "@/lib/store";
import { listFeedback } from "@/lib/feedback";
import { commissionOf, listIntros } from "@/lib/pilot";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DAY = 86_400_000;

export async function GET(req: Request) {
  if (!isAdmin(req)) return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  const [orders, feedback, intros] = await Promise.all([listOrderSummaries(), listFeedback(5000), listIntros()]);
  const now = Date.now();
  const reports = orders.filter((o) => o.status === "paid");
  const since = (days: number) => reports.filter((o) => now - Date.parse(o.createdAt) < days * DAY).length;

  // reports per week, last 8 weeks (oldest first)
  const weeks = Array.from({ length: 8 }, (_, i) => {
    const end = now - (7 - i) * 7 * DAY;
    const start = end - 7 * DAY;
    return { start: new Date(start).toISOString(), count: reports.filter((o) => { const t = Date.parse(o.createdAt); return t >= start && t < end; }).length };
  });

  const tally = (vals: string[]) => Object.entries(vals.reduce<Record<string, number>>((a, v) => { if (v) a[v] = (a[v] ?? 0) + 1; return a; }, {}))
    .sort((a, b) => b[1] - a[1]).map(([k, n]) => ({ k, n }));

  const rated = feedback.filter((f) => f.rating);
  const landing = feedback.filter((f) => f.kind === "landing");
  const ordered = intros.filter((i) => i.status === "ordered");

  return NextResponse.json({
    reports: { total: reports.length, week: since(7), month: since(30), brides: new Set(reports.map((o) => o.email.toLowerCase())).size, weeks },
    events: tally(reports.flatMap((o) => o.events)),
    silhouettes: tally(reports.map((o) => o.bodyKey)),
    undertones: tally(reports.map((o) => o.undertone)),
    feedback: {
      count: rated.length,
      avg: rated.length ? Math.round((rated.reduce((a, f) => a + (f.rating ?? 0), 0) / rated.length) * 10) / 10 : null,
    },
    website: {
      brides: landing.filter((f) => f.topic === "Bride").length,
      boutiques: landing.filter((f) => f.topic === "Boutique" || f.topic === "Boutique or designer").length,
      investors: landing.filter((f) => f.topic === "Investor").length,
    },
    intros: {
      total: intros.length,
      visited: intros.filter((i) => i.status === "visited" || i.status === "ordered").length,
      ordered: ordered.length,
      advance: ordered.reduce((a, i) => a + (i.advance ?? 0), 0),
      commission: ordered.reduce((a, i) => a + commissionOf(i), 0),
    },
  });
}
