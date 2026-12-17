"use client";
import { useCallback, useEffect, useState } from "react";
import { formatPKR } from "@/lib/profile";
import { BODY_NAMES, type BodyKey } from "@/lib/body";

interface Stats {
  reports: { total: number; week: number; month: number; brides: number; weeks: { start: string; count: number }[] };
  events: { k: string; n: number }[];
  silhouettes: { k: string; n: number }[];
  undertones: { k: string; n: number }[];
  feedback: { count: number; avg: number | null };
  website: { brides: number; boutiques: number; investors: number };
  intros: { total: number; visited: number; ordered: number; advance: number; commission: number };
}
type Status = "introduced" | "visited" | "ordered" | "lost";
interface Intro { id: string; createdAt: string; bride: string; boutique: string; status: Status; advance: number | null; commissionPct: number | null; note: string }

const STATUS_LABEL: Record<Status, string> = { introduced: "Introduced", visited: "Visited boutique", ordered: "Ordered", lost: "Didn't go ahead" };
// Rough "ready to talk to investors" markers. Guidance only.
const GOALS = [
  { k: "brides", t: "Brides using the style tool", goal: 300 },
  { k: "intros", t: "Introductions to boutiques", goal: 30 },
  { k: "orders", t: "Orders from introductions", goal: 5 },
] as const;

const EMPTY = { bride: "", boutique: "Naz Couture", status: "introduced" as Status, advance: "", commissionPct: "7.5", note: "", date: "" };

export default function PilotAdmin({ pw }: { pw: string }) {
  const [s, setS] = useState<Stats | null>(null);
  const [intros, setIntros] = useState<Intro[]>([]);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const H = { "x-admin-password": pw };

  const load = useCallback(async () => {
    const [a, b] = await Promise.all([
      fetch("/api/admin/stats", { headers: H, cache: "no-store" }).then((r) => r.json()),
      fetch("/api/admin/intros", { headers: H, cache: "no-store" }).then((r) => r.json()),
    ]);
    if (a.error || b.error) { setMsg(a.error || b.error); return; }
    setS(a); setIntros(b.intros);
  }, [pw]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [load]);

  async function save(e: React.FormEvent) {
    e.preventDefault(); setMsg("");
    const r = await fetch("/api/admin/intros", {
      method: "POST", headers: { ...H, "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, id: editing ?? undefined }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { setMsg(j.error || "Error"); return; }
    setForm(EMPTY); setEditing(null); load();
  }
  async function quickStatus(i: Intro, status: Status) {
    await fetch("/api/admin/intros", { method: "POST", headers: { ...H, "Content-Type": "application/json" }, body: JSON.stringify({ ...i, status, date: i.createdAt }) });
    load();
  }
  async function remove(i: Intro) {
    if (!confirm(`Delete the introduction of ${i.bride} to ${i.boutique}?`)) return;
    await fetch(`/api/admin/intros?id=${encodeURIComponent(i.id)}`, { method: "DELETE", headers: H });
    load();
  }
  function edit(i: Intro) {
    setEditing(i.id);
    setForm({ bride: i.bride, boutique: i.boutique, status: i.status, advance: i.advance ? String(i.advance) : "", commissionPct: i.commissionPct ? String(i.commissionPct) : "", note: i.note, date: i.createdAt.slice(0, 10) });
    window.scrollTo({ top: document.getElementById("intro-form")?.offsetTop ?? 0, behavior: "smooth" });
  }

  if (!s) return <div className="card"><p className="muted">{msg || "Loading pilot numbers…"}</p></div>;
  const maxWeek = Math.max(1, ...s.reports.weeks.map((w) => w.count));
  const goalVal = { brides: s.reports.brides, intros: s.intros.total, orders: s.intros.ordered };

  return (
    <div className="stack">
      <div className="kpis">
        <Kpi n={s.reports.total} t="Reports created" sub={`${s.reports.week} this week · ${s.reports.month} in 30 days`} />
        <Kpi n={s.reports.brides} t="Unique brides" sub="by email" />
        <Kpi n={s.feedback.avg != null ? `${s.feedback.avg} ♥` : "—"} t="Average rating" sub={`${s.feedback.count} ratings`} />
        <Kpi n={s.website.brides} t="Match requests" sub="brides via the website form" />
        <Kpi n={s.intros.total} t="Introductions" sub={`${s.intros.visited} visited · ${s.intros.ordered} ordered`} />
        <Kpi n={formatPKR(s.intros.commission)} t="Commission earned" sub={`on ${formatPKR(s.intros.advance)} advances`} />
      </div>

      <div className="card">
        <h2>Reports per week</h2>
        <div className="bars" role="img" aria-label={`Reports per week, last 8 weeks: ${s.reports.weeks.map((w) => w.count).join(", ")}`}>
          {s.reports.weeks.map((w) => (
            <div className="bar-col" key={w.start}>
              <span className="bar-n">{w.count}</span>
              <div className="bar-v" style={{ height: `${(w.count / maxWeek) * 100}%` }} />
              <span className="bar-l">{new Date(w.start).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h2>Readiness markers</h2>
        <p className="muted">Rough guides for when the numbers start to speak for themselves. Not rules.</p>
        {GOALS.map((g) => {
          const v = goalVal[g.k];
          return (
            <div className="goal" key={g.k}>
              <div className="between"><span>{g.t}</span><b>{v} / {g.goal}</b></div>
              <div className="goal-track"><div style={{ width: `${Math.min(100, (v / g.goal) * 100)}%` }} /></div>
            </div>
          );
        })}
      </div>

      <div className="grid2">
        <Tally title="Events brides chose" rows={s.events} />
        <Tally title="Silhouettes" rows={s.silhouettes.map((x) => ({ ...x, k: BODY_NAMES[x.k as BodyKey] ?? x.k }))} />
      </div>
      <div className="grid2">
        <Tally title="Undertones" rows={s.undertones} />
        <div className="card">
          <h2>Website enquiries</h2>
          <ul className="tally">
            <li><span>Brides</span><b>{s.website.brides}</b></li>
            <li><span>Boutiques</span><b>{s.website.boutiques}</b></li>
            <li><span>Investors following</span><b>{s.website.investors}</b></li>
          </ul>
        </div>
      </div>

      <form className="card" id="intro-form" onSubmit={save}>
        <h2>{editing ? "Edit introduction" : "Log an introduction"}</h2>
        <p className="muted">Add a row each time you connect a bride with a boutique, and update it when she visits or orders.</p>
        <div className="grid2">
          <label className="field"><span>Bride (name or order ID)</span><input required value={form.bride} onChange={(e) => setForm({ ...form, bride: e.target.value })} /></label>
          <label className="field"><span>Boutique</span><input required value={form.boutique} onChange={(e) => setForm({ ...form, boutique: e.target.value })} /></label>
          <label className="field"><span>Status</span>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Status })}>
              {(Object.keys(STATUS_LABEL) as Status[]).map((k) => <option key={k} value={k}>{STATUS_LABEL[k]}</option>)}
            </select>
          </label>
          <label className="field"><span>Date</span><input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label>
          {form.status === "ordered" && <>
            <label className="field"><span>Advance paid (PKR)</span><input type="number" min="0" inputMode="numeric" value={form.advance} onChange={(e) => setForm({ ...form, advance: e.target.value })} /></label>
            <label className="field"><span>Commission %</span><input type="number" min="0" max="100" step="0.5" value={form.commissionPct} onChange={(e) => setForm({ ...form, commissionPct: e.target.value })} /></label>
          </>}
        </div>
        <label className="field"><span>Note (optional)</span><input value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} /></label>
        {msg && <div className="alert">{msg}</div>}
        <div className="row">
          <button className="btn btn-primary">{editing ? "Save changes" : "Add introduction"}</button>
          {editing && <button type="button" className="btn" onClick={() => { setEditing(null); setForm(EMPTY); }}>Cancel</button>}
        </div>
      </form>

      <div className="card">
        <h2>Introductions ({intros.length})</h2>
        {intros.length === 0 ? <p className="muted">None logged yet.</p> : (
          <div style={{ overflowX: "auto" }}>
            <table className="adm">
              <thead><tr><th>Date</th><th>Bride</th><th>Boutique</th><th>Status</th><th>Advance</th><th>Commission</th><th></th></tr></thead>
              <tbody>
                {intros.map((i) => (
                  <tr key={i.id}>
                    <td>{new Date(i.createdAt).toLocaleDateString("en-GB")}</td>
                    <td>{i.bride}{i.note && <div className="muted" style={{ fontSize: 12 }}>{i.note}</div>}</td>
                    <td>{i.boutique}</td>
                    <td>
                      <select value={i.status} onChange={(e) => quickStatus(i, e.target.value as Status)} aria-label="Status">
                        {(Object.keys(STATUS_LABEL) as Status[]).map((k) => <option key={k} value={k}>{STATUS_LABEL[k]}</option>)}
                      </select>
                    </td>
                    <td>{i.advance ? formatPKR(i.advance) : "—"}</td>
                    <td>{i.status === "ordered" && i.advance && i.commissionPct ? `${formatPKR(Math.round(i.advance * i.commissionPct / 100))} (${i.commissionPct}%)` : "—"}</td>
                    <td className="row" style={{ gap: 6 }}>
                      <button className="btn" onClick={() => edit(i)}>Edit</button>
                      <button className="btn" onClick={() => remove(i)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function Kpi({ n, t, sub }: { n: number | string; t: string; sub?: string }) {
  return <div className="kpi"><b>{n}</b><span>{t}</span>{sub && <small>{sub}</small>}</div>;
}

function Tally({ title, rows }: { title: string; rows: { k: string; n: number }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.n));
  return (
    <div className="card">
      <h2>{title}</h2>
      {rows.length === 0 ? <p className="muted">No data yet.</p> : (
        <ul className="tally">
          {rows.slice(0, 8).map((r) => (
            <li key={r.k}><span>{r.k}</span><b>{r.n}</b><i style={{ width: `${(r.n / max) * 100}%` }} /></li>
          ))}
        </ul>
      )}
    </div>
  );
}
