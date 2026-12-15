import { notFound, redirect } from "next/navigation";
import { getOrder } from "@/lib/store";
import { safeEqual } from "@/lib/ids";
import FeedbackBox from "@/components/FeedbackBox";
import PdfButton from "@/components/PrintButton";

export const dynamic = "force-dynamic";
export const metadata = { title: "Your Personal Style Report", robots: { index: false } };

export default async function ReportPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ k?: string }> }) {
  const { id } = await params;
  const { k = "" } = await searchParams;
  const o = await getOrder(id);
  if (!o || !safeEqual(k, o.token)) notFound();
  if (o.status !== "paid" || !o.report) redirect(`/pay/${encodeURIComponent(id)}?k=${encodeURIComponent(k)}`);
  const r = o.report;

  return (
    <div className="wrap">
      <div className="card">
        <div className="label">Prepared for {o.name} · {o.id}</div>
        <h1 style={{ fontSize: "clamp(22px, 5.2vw, 28px)" }}>{r.headline}</h1>
        <div className="row" style={{ flexWrap: "nowrap", gap: 16 }}>
          <div className="swatch" style={{ background: r.skinHex, width: 56, height: 56, border: "4px solid #fff", flex: "none" }} />
          <div style={{ minWidth: 0 }}>
            <div className="cinzel" style={{ fontSize: 16 }}>{r.bodyName}</div>
            <div className="muted">{r.depth} · {r.undertone} undertone</div>
          </div>
        </div>
        <div className="row no-print"><PdfButton href={`/api/orders/${encodeURIComponent(o.id)}/pdf?k=${encodeURIComponent(k)}`} /></div>
      </div>

      <div className="card">
        <h2>Colours that make you glow</h2>
        <div className="row" style={{ gap: 14 }}>
          {r.palette.map((c) => (
            <div className="sw-item" key={c.name}><div className="swatch" style={{ background: c.hex }} />{c.name}</div>
          ))}
        </div>
      </div>

      <div className="card">
        <h2>Your Personal Style Report</h2>
        {r.sections.map((s) => (
          <div className="report-sec" key={s.title}><h3>{s.title}</h3><p>{s.text}</p></div>
        ))}
      </div>

      <div className="card">
        <h2>Your event-by-event looks</h2>
        {r.looks.map((l) => (
          <div className="report-sec look" key={l.event}>
            <h3>{l.event}</h3>
            <div className="row">
              {l.colours.map((c) => (
                <span key={c.name} className="row" style={{ gap: 6, fontSize: 12 }}>
                  <span className="swatch" style={{ background: c.hex, width: 22, height: 22, display: "inline-block" }} />{c.name}
                </span>
              ))}
            </div>
            <p>{l.text}</p>
          </div>
        ))}
      </div>
      <FeedbackBox kind="report" orderId={o.id} />
      <p className="footer">Save your PDF now — this page is your private access to your report, so keep the link to yourself.</p>
    </div>
  );
}
