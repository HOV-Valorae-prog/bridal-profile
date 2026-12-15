import { notFound, redirect } from "next/navigation";
import { getOrder } from "@/lib/store";
import { safeEqual } from "@/lib/ids";
import FeedbackBox from "@/components/FeedbackBox";
import PdfButton from "@/components/PrintButton";
import Icon, { EVENT_ICON, SECTION_ICON } from "@/components/Icons";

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
      <div className="card step-anim">
        <div className="label">For {o.name.split(" ")[0]} · {o.id}</div>
        <h1 style={{ fontSize: "clamp(22px, 5.2vw, 28px)" }}>{r.headline}</h1>
        <div className="row" style={{ flexWrap: "nowrap", gap: 16 }}>
          <div className="swatch pop" style={{ background: r.skinHex, width: 56, height: 56, border: "4px solid #fff", flex: "none" }} />
          <div style={{ minWidth: 0 }}>
            <div className="cinzel" style={{ fontSize: 16 }}>{r.bodyName}</div>
            <div className="muted">{r.depth} · {r.undertone} undertone</div>
          </div>
        </div>
        <div className="row no-print"><PdfButton href={`/api/orders/${encodeURIComponent(o.id)}/pdf?k=${encodeURIComponent(k)}`} /></div>
      </div>

      <div className="card step-anim">
        <h2><Icon name="palette" size={20} /> Your colours</h2>
        <div className="palette stagger">
          {r.palette.map((c) => (
            <div className="sw-item" key={c.name}><div className="swatch" style={{ background: c.hex }} />{c.name}</div>
          ))}
        </div>
      </div>

      <div className="card step-anim">
        <h2><Icon name="sparkle" size={20} /> Your style plan</h2>
        <p className="tip">Tap a section to open it</p>
        <div className="acc stagger">
          {r.sections.map((s, i) => (
            <details key={s.title} open={i === 0}>
              <summary><span className="inc-icon"><Icon name={SECTION_ICON[s.title] ?? "sparkle"} size={20} /></span><span>{s.title}</span></summary>
              <p>{s.text}</p>
            </details>
          ))}
        </div>
      </div>

      {r.looks.length > 0 && (
        <div className="card step-anim">
          <h2><Icon name="calendar" size={20} /> Your event looks</h2>
          <div className="acc stagger">
            {r.looks.map((l) => (
              <details key={l.event}>
                <summary>
                  <span className="inc-icon"><Icon name={EVENT_ICON[l.event] ?? "star"} size={20} /></span>
                  <span>{l.event}</span>
                  <span className="dots">{l.colours.map((c) => <i key={c.name} style={{ background: c.hex }} title={c.name} />)}</span>
                </summary>
                <p>{l.text}</p>
              </details>
            ))}
          </div>
        </div>
      )}
      <FeedbackBox kind="report" orderId={o.id} />
      <p className="footer"><Icon name="lock" size={13} /> Save your PDF · keep this link private</p>
    </div>
  );
}
