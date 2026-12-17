"use client";
import { useCallback, useEffect, useState } from "react";
import { formatPKR } from "@/lib/profile";
import FeedbackAdmin from "./FeedbackAdmin";
import PilotAdmin from "./PilotAdmin";

interface Row {
  id: string; createdAt: string; name: string; email: string; phone: string; amount: number;
  discountCode: string | null; status: string; payMethod: string | null; txnRef: string | null;
  payerName: string | null; submittedAt: string | null; paidAt: string | null; note: string | null; reportLink: string | null;
}
const TABS = [
  { k: "pilot", t: "Pilot numbers" },
  { k: "submitted", t: "To verify" },
  { k: "paid", t: "Paid" },
  { k: "awaiting_payment", t: "Not paid yet" },
  { k: "rejected", t: "Rejected" },
  { k: "", t: "All" },
  { k: "feedback", t: "Feedback" },
];

export default function AdminClient() {
  const [pw, setPw] = useState("");
  const [authed, setAuthed] = useState(false);
  const [tab, setTab] = useState("pilot");
  const [rows, setRows] = useState<Row[]>([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => { const p = sessionStorage.getItem("bp-admin"); if (p) setPw(p); }, []);

  const load = useCallback(async (p = pw, t = tab) => {
    const r = await fetch(`/api/admin/orders${t && t !== "pilot" && t !== "feedback" ? `?status=${t}` : ""}`, { headers: { "x-admin-password": p }, cache: "no-store" });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { if (r.status === 401) setAuthed(false); setMsg(j.error || "Error"); return; }
    setAuthed(true); setRows(j.orders);
    sessionStorage.setItem("bp-admin", p);
  }, [pw, tab]);

  useEffect(() => { if (authed && tab !== "feedback" && tab !== "pilot") load(pw, tab); }, [tab]); // eslint-disable-line react-hooks/exhaustive-deps

  async function act(id: string, action: "approve" | "reject" | "delete") {
    let note: string | undefined;
    if (action === "delete") {
      if (!confirm(`Delete ${id} permanently? Use this for test or spam orders.`)) return;
    } else if (action === "reject") {
      const n = prompt("Message to show the customer:", "We couldn't find this payment. Please check the Transaction ID and amount.");
      if (n === null) return;
      note = n;
    } else if (!confirm(`Approve ${id}? Only approve after you see the money in your ABL account.`)) return;
    setBusy(id);
    const r = await fetch(`/api/admin/orders/${encodeURIComponent(id)}`, {
      method: "POST", headers: { "Content-Type": "application/json", "x-admin-password": pw },
      body: JSON.stringify({ action, note }),
    });
    const j = await r.json().catch(() => ({}));
    setBusy(null);
    if (!r.ok) { setMsg(j.error || "Error"); return; }
    if (action === "delete") setMsg(`✓ ${id} deleted.`);
    if (action === "approve") setMsg(`✓ ${id} approved. Her page unlocks automatically with the PDF download.${j.emailed ? " Report link also emailed." : ""}${j.aiWritten ? " (AI-personalised)" : ""}`);
    load();
  }

  const logout = useCallback(() => setAuthed(false), []);

  if (!authed) {
    return (
      <div className="wrap" style={{ maxWidth: 420 }}>
        <h1 style={{ fontSize: 24 }}>Admin</h1>
        <form className="card" onSubmit={(e) => { e.preventDefault(); load(pw, tab); }}>
          <label className="field"><span>Password</span><input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" /></label>
          {msg && <div className="alert">{msg}</div>}
          <button className="btn btn-primary">Sign in</button>
        </form>
      </div>
    );
  }

  const total = rows.filter((r) => r.status === "paid").reduce((a, r) => a + r.amount, 0);
  return (
    <div className="wrap" style={{ maxWidth: 1100 }}>
      <div className="between"><h1 style={{ fontSize: 24 }}>{tab === "feedback" ? "Feedback" : tab === "pilot" ? "Pilot numbers" : "Orders"}</h1>{tab !== "feedback" && tab !== "pilot" && <button className="btn" onClick={() => load()}>Refresh</button>}</div>
      <div className="row">{TABS.map((t) => <button key={t.k} className="chip" aria-pressed={tab === t.k} onClick={() => { setTab(t.k); setMsg(""); }}>{t.t}</button>)}</div>
      {tab === "pilot" ? <PilotAdmin pw={pw} /> : tab === "feedback" ? <FeedbackAdmin pw={pw} onAuthFail={logout} /> : <>
      {msg && <div className="okbox">{msg}</div>}
      {tab === "paid" && <div className="muted">Revenue in this list: <b>{formatPKR(total)}</b> from {rows.length} orders</div>}
      <div className="card" style={{ overflowX: "auto" }}>
        {rows.length === 0 ? <p className="muted">Nothing here.</p> : (
          <table className="adm">
            <thead><tr><th>Order</th><th>Customer</th><th>Amount</th><th>Payment</th><th></th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td><b>{r.id}</b><br /><span className="muted">{new Date(r.createdAt).toLocaleString("en-PK")}</span><br />{r.status}</td>
                  <td>{r.name}{r.email && <><br /><a href={`mailto:${r.email}`}>{r.email}</a></>}{r.phone && <><br /><a href={`https://wa.me/${r.phone.replace(/^0/, "92").replace(/\D/g, "")}`} target="_blank" rel="noreferrer">{r.phone}</a></>}</td>
                  <td>{r.payMethod === "Free pilot" ? "Free pilot" : formatPKR(r.amount)}{r.discountCode && <><br /><span className="muted">code {r.discountCode}</span></>}</td>
                  <td>{r.txnRef ? <><b>{r.txnRef}</b><br />{r.payMethod} · {r.payerName}</> : <span className="muted">—</span>}{r.note && <><br /><span className="muted">{r.note}</span></>}</td>
                  <td>
                    {r.status === "submitted" || r.status === "rejected" || r.status === "awaiting_payment" ? (
                      <div className="row">
                        <button className="btn btn-primary" disabled={busy === r.id} onClick={() => act(r.id, "approve")}>{busy === r.id ? "Generating…" : "Approve"}</button>
                        {r.status !== "rejected" && <button className="btn" disabled={busy === r.id} onClick={() => act(r.id, "reject")}>Reject</button>}
                        <button className="btn" disabled={busy === r.id} onClick={() => act(r.id, "delete")}>Delete</button>
                      </div>
                    ) : r.reportLink ? (
                      <div className="row">
                        <a className="btn" href={r.reportLink} target="_blank" rel="noreferrer">Open report</a>
                        <button className="btn" onClick={() => navigator.clipboard?.writeText(location.origin + r.reportLink)}>Copy link</button>
                      </div>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      </>}
    </div>
  );
}
