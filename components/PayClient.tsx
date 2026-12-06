"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { track } from "@vercel/analytics";
import { formatPKR } from "@/lib/profile";

interface OrderView {
  id: string; name: string; status: "awaiting_payment" | "submitted" | "paid" | "rejected";
  amount: number; discountCode: string | null; txnRef: string | null; note: string | null;
  preview: { headline: string; bodyName: string; undertone: string; depth: string; skinHex: string };
  pay: { accountTitle: string; bankName: string; accountNumber: string; iban: string; raastId: string; instructions: string[] } | null;
}

function Copy({ label, value }: { label: string; value: string }) {
  const [done, setDone] = useState(false);
  if (!value) return null;
  return (
    <div className="copy">
      <div><div className="label">{label}</div><b>{value}</b></div>
      <button type="button" className="btn" onClick={async () => { await navigator.clipboard?.writeText(value.replace(/\s/g, "")); setDone(true); setTimeout(() => setDone(false), 1500); }}>{done ? "Copied ✓" : "Copy"}</button>
    </div>
  );
}

export default function PayClient({ id, token }: { id: string; token: string }) {
  const router = useRouter();
  const [o, setO] = useState<OrderView | null>(null);
  const [err, setErr] = useState("");
  const [method, setMethod] = useState("RAAST");
  const [txn, setTxn] = useState("");
  const [payer, setPayer] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const r = await fetch(`/api/orders/${encodeURIComponent(id)}?k=${encodeURIComponent(token)}`, { cache: "no-store" });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { setErr(j.error || "Order not found."); return; }
    setO(j);
    if (j.status === "paid") router.replace(`/r/${encodeURIComponent(id)}?k=${encodeURIComponent(token)}`);
  }, [id, token, router]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (o?.status !== "submitted") return;
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, [o?.status, load]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr("");
    const r = await fetch(`/api/orders/${encodeURIComponent(id)}/pay`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ k: token, txnRef: txn, method, payerName: payer }),
    });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) { setErr(j.error || "Something went wrong."); return; }
    track("payment_submitted", { method });
    load();
  }

  if (err && !o) return <div className="wrap"><div className="alert">{err}</div><a href="/">← Back to the calculator</a></div>;
  if (!o) return <div className="wrap"><p className="muted">Loading your order…</p></div>;

  return (
    <div className="wrap">
      <h1 style={{ fontSize: "clamp(26px,5vw,36px)" }}>Almost there, {o.name.split(" ")[0]}</h1>
      <div className="card">
        <div className="between">
          <div>
            <div className="label">Order reference</div>
            <div className="cinzel" style={{ fontSize: 20 }}>{o.id}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div className="label">Amount</div>
            <div className="price">{formatPKR(o.amount)}</div>
          </div>
        </div>
        <div className="muted">{o.preview.headline}</div>
      </div>

      {o.status === "submitted" && (
        <div className="card" aria-live="polite">
          <h2>Payment received — verifying ⏳</h2>
          <p className="muted">We&apos;re confirming transaction <b>{o.txnRef}</b> with the bank. This usually takes a few minutes to a few hours.</p>
          <p className="muted">Keep this page open: as soon as it&apos;s confirmed, your report opens here automatically with a <b>Download PDF</b> button to save it to your phone.</p>
          <p className="muted">Closing it? Reopen this site in the same browser and tap <b>&quot;Already ordered?&quot;</b>, or copy your private link now:</p>
          <Copy label="Your private order link" value={typeof window !== "undefined" ? window.location.href : ""} />
        </div>
      )}

      {(o.status === "awaiting_payment" || o.status === "rejected") && o.pay && (
        <>
          {o.status === "rejected" && <div className="alert" role="alert">{o.note || "We couldn't verify your payment."} You can submit it again below.</div>}
          <div className="card">
            <div className="step-head"><span className="badge">1</span><h2>Send {formatPKR(o.amount)}</h2></div>
            <ol className="muted" style={{ paddingLeft: 18, margin: 0 }}>
              {o.pay.instructions.map((t) => <li key={t}>{t}</li>)}
            </ol>
            <Copy label="RAAST ID" value={o.pay.raastId} />
            <Copy label="IBAN" value={o.pay.iban} />
            <Copy label="Account number" value={o.pay.accountNumber} />
            <div className="muted">Account title: <b>{o.pay.accountTitle || "—"}</b> · {o.pay.bankName}</div>
            <div className="muted">Add <b>{o.id}</b> in the payment note/purpose if your app allows it.</div>
          </div>
          <form className="card" onSubmit={submit}>
            <div className="step-head"><span className="badge">2</span><h2>Confirm your payment</h2></div>
            <label className="field"><span>Paid with</span>
              <select value={method} onChange={(e) => setMethod(e.target.value)}>
                {["RAAST", "JazzCash", "Easypaisa", "Bank transfer", "Other"].map((m) => <option key={m}>{m}</option>)}
              </select>
            </label>
            <label className="field"><span>Transaction ID (TID) from your receipt</span><input required value={txn} onChange={(e) => setTxn(e.target.value)} /></label>
            <label className="field"><span>Name on the account you paid from</span><input required value={payer} onChange={(e) => setPayer(e.target.value)} /></label>
            {err && <div className="alert" role="alert">{err}</div>}
            <button className="btn btn-primary btn-big" disabled={busy}>{busy ? "Submitting…" : "I've paid — unlock my report"}</button>
          </form>
        </>
      )}
      <a className="muted" href="/">← Back to the calculator</a>
    </div>
  );
}
