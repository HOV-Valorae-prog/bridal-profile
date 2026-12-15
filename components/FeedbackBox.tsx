"use client";
import { useState } from "react";

type Kind = "result" | "report" | "contact";

const COPY: Record<Kind, { title: string; sub: string; placeholder: string; button: string; thanks: string }> = {
  result: {
    title: "How was your experience?",
    sub: "Tap a heart — a few words help too.",
    placeholder: "Your thoughts (optional)",
    button: "Send feedback",
    thanks: "Thank you so much for your feedback 💕",
  },
  report: {
    title: "How do you like your report?",
    sub: "Tap a heart — a few words help too.",
    placeholder: "What did you love? What could be better? (optional)",
    button: "Send feedback",
    thanks: "Thank you — we really appreciate it 💕",
  },
  contact: {
    title: "Send us a message",
    sub: "Questions about an order, a payment or a refund? Write to us here and we'll get back to you.",
    placeholder: "Your message",
    button: "Send message",
    thanks: "Message sent — we'll get back to you soon.",
  },
};

export default function FeedbackBox({ kind, orderId }: { kind: Kind; orderId?: string }) {
  const c = COPY[kind];
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [reply, setReply] = useState("");
  const [order, setOrder] = useState(orderId ?? "");
  const [share, setShare] = useState(true);
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    if (kind === "contact" && (!message.trim() || !reply.trim())) { setErr("Please write your message and how we can reach you."); return; }
    if (kind !== "contact" && !rating && !message.trim()) { setErr("Tap a heart rating or write a few words."); return; }
    setBusy(true);
    const r = await fetch("/api/feedback", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, rating: rating || null, message, name, reply, orderId: order.trim().toUpperCase() || undefined, share: kind !== "contact" && share, website }),
    }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    setBusy(false);
    if (!r || !r.ok) { setErr(j.error || "Couldn't send right now — please try again."); return; }
    setDone(true);
  }

  if (done) return <div className="card no-print"><div className="okbox" role="status">{c.thanks}</div></div>;

  return (
    <form className="card no-print" onSubmit={submit} aria-label={c.title}>
      <h2>{c.title}</h2>
      <p className="muted" style={{ margin: 0 }}>{c.sub}</p>
      {kind !== "contact" && (
        <div className="hearts" role="radiogroup" aria-label="Your rating">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} out of 5`}
              className={n <= rating ? "on" : ""} onClick={() => setRating(n)}>♥</button>
          ))}
        </div>
      )}
      {(kind === "contact" || rating > 0) && <div className="stack step-anim">
      <label className="field"><span>{kind === "contact" ? "Message" : "Feedback"}</span>
        <textarea rows={3} maxLength={2000} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={c.placeholder} required={kind === "contact"} />
      </label>
      <div className="grid2">
        <label className="field"><span>Your name (optional)</span><input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
        {kind === "contact"
          ? <label className="field"><span>Email or WhatsApp to reply to</span><input required value={reply} onChange={(e) => setReply(e.target.value)} /></label>
          : <span />}
      </div>
      {kind === "contact" && (
        <label className="field"><span>Order reference (if you have one)</span><input value={order} placeholder="BP-XXXXXX" onChange={(e) => setOrder(e.target.value)} /></label>
      )}
      {kind !== "contact" && (
        <label className="consent">
          <input type="checkbox" checked={share} onChange={(e) => setShare(e.target.checked)} />
          <span>You may share my words on this site (first name only)</span>
        </label>
      )}
      <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden value={website} onChange={(e) => setWebsite(e.target.value)} name="website" />
      {err && <div className="alert" role="alert">{err}</div>}
      <button className="btn btn-primary" disabled={busy}>{busy ? "Sending…" : c.button}</button>
      </div>}
    </form>
  );
}
