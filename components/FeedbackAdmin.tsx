"use client";
import { useCallback, useEffect, useState } from "react";

interface Fb { id: string; createdAt: string; kind: "result" | "report" | "contact" | "landing"; rating: number | null; message: string; name: string; reply: string; orderId: string | null; topic?: string; org?: string }
const KIND = { result: "Free result", report: "Paid report", contact: "Contact message", landing: "Valorae website" };
const FILTERS = [{ k: "", t: "All" }, { k: "contact", t: "Messages" }, { k: "report", t: "From paid reports" }, { k: "result", t: "From free results" }, { k: "landing", t: "From Valorae website" }];

export default function FeedbackAdmin({ pw, onAuthFail }: { pw: string; onAuthFail: () => void }) {
  const [rows, setRows] = useState<Fb[] | null>(null);
  const [f, setF] = useState("");
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    const r = await fetch("/api/admin/feedback", { headers: { "x-admin-password": pw }, cache: "no-store" });
    const j = await r.json().catch(() => ({}));
    if (r.status === 401) return onAuthFail();
    if (!r.ok) { setErr(j.error || "Error"); return; }
    setRows(j.feedback);
  }, [pw, onAuthFail]);
  useEffect(() => { load(); }, [load]);

  async function del(id: string) {
    if (!confirm("Delete this feedback?")) return;
    await fetch(`/api/admin/feedback?id=${encodeURIComponent(id)}`, { method: "DELETE", headers: { "x-admin-password": pw } });
    load();
  }

  if (err) return <div className="alert">{err}</div>;
  if (!rows) return <p className="muted">Loading…</p>;
  const rated = rows.filter((r) => r.rating);
  const avg = rated.length ? (rated.reduce((a, r) => a + (r.rating ?? 0), 0) / rated.length).toFixed(1) : null;
  const shown = rows.filter((r) => !f || r.kind === f);

  return (
    <>
      <div className="row">{FILTERS.map((x) => <button key={x.k} className="chip" aria-pressed={f === x.k} onClick={() => setF(x.k)}>{x.t}</button>)}</div>
      {avg && <div className="muted">Average rating: <b>{avg} / 5</b> from {rated.length} ratings</div>}
      {shown.length === 0 ? <div className="card"><p className="muted">No feedback yet.</p></div> : shown.map((r) => (
        <div className="card" key={r.id} style={{ gap: 8 }}>
          <div className="between">
            <div className="label">{KIND[r.kind]}{r.topic ? ` · ${r.topic}` : ""} · {new Date(r.createdAt).toLocaleString("en-PK")}</div>
            <button className="btn" onClick={() => del(r.id)}>Delete</button>
          </div>
          {r.rating && <div style={{ color: "#a1474d", fontSize: 20 }} aria-label={`${r.rating} out of 5`}>{"♥".repeat(r.rating)}<span style={{ color: "#dccfcb" }}>{"♥".repeat(5 - r.rating)}</span></div>}
          {r.message && <p style={{ margin: 0, whiteSpace: "pre-line" }}>{r.message}</p>}
          <div className="muted">
            {r.name || "Anonymous"}{r.org && <> · {r.org}</>}
            {r.reply && <> · reply to: {/@/.test(r.reply) ? <a href={`mailto:${r.reply}`}>{r.reply}</a> : <a href={`https://wa.me/${r.reply.replace(/^0/, "92").replace(/\D/g, "")}`} target="_blank" rel="noreferrer">{r.reply}</a>}</>}
            {r.orderId && <> · order {r.orderId}</>}
          </div>
        </div>
      ))}
    </>
  );
}
