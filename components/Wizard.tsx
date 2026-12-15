"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { track } from "@vercel/analytics";
import {
  BODY_NAMES, BODY_SHORT, BODY_SUMMARY, classifyBody, validateMeasurements,
  type Measurements, type Unit, type WeightUnit,
} from "@/lib/body";
import { GLOW, UNDERTONE_LINE, blendSkin } from "@/lib/skin";
import {
  EVENTS, FREE_PILOT, FOLLOWER_DISCOUNT_PKR, INSTAGRAM_HANDLE, PRICE_PKR, formatPKR,
  type EventName, type ProfileInput,
} from "@/lib/profile";
import { makeShareCard, shareOrDownload } from "@/lib/sharecard";
import FeedbackBox from "./FeedbackBox";
import SkinStep, { type SkinState } from "./SkinStep";

type Raw = { unit: Unit; height: string; bust: string; waist: string; hips: string; weight: string; weightUnit: WeightUnit };
interface Saved { step: number; raw: Raw; skin: SkinState; events: EventName[] }

const KEY = "bp-state-v2";
const EMPTY: Saved = {
  step: 0,
  raw: { unit: "in", height: "", bust: "", waist: "", hips: "", weight: "", weightUnit: "kg" },
  skin: { cam: null, camSource: null, answers: {} },
  events: [],
};
const STEPS = ["Measurements", "Skin tone", "Events", "Your result"];

export default function Wizard() {
  const router = useRouter();
  const [s, setS] = useState<Saved>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [touched, setTouched] = useState(false);
  const [checkout, setCheckout] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [lastOrder, setLastOrder] = useState<{ id: string; token: string } | null>(null);

  useEffect(() => {
    try {
      const v = localStorage.getItem(KEY);
      if (v) setS({ ...EMPTY, ...JSON.parse(v) });
      const o = localStorage.getItem("bp-last-order");
      if (o) setLastOrder(JSON.parse(o));
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => { if (loaded) localStorage.setItem(KEY, JSON.stringify(s)); }, [s, loaded]);

  const m: Measurements = useMemo(() => {
    const n = (x: string) => parseFloat(x) || 0;
    return { unit: s.raw.unit, bust: n(s.raw.bust), waist: n(s.raw.waist), hips: n(s.raw.hips), height: n(s.raw.height), weight: n(s.raw.weight) || undefined, weightUnit: s.raw.weightUnit };
  }, [s.raw]);
  const errs = validateMeasurements(m);
  const bodyKey = errs.length ? null : classifyBody(m);

  const skin = s.skin.cam && s.skin.camSource ? blendSkin(s.skin.cam, s.skin.camSource, s.skin.answers) : null;

  const go = (step: number) => {
    setS((p) => ({ ...p, step }));
    setTouched(false);
    track("step", { step: STEPS[step] });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const setRaw = (k: keyof Raw, v: string) => setS((p) => ({ ...p, raw: { ...p.raw, [k]: v } }));
  const switchUnit = (u: Unit) => {
    if (s.raw.unit === u) return;
    const f = u === "cm" ? 2.54 : 1 / 2.54;
    const c = (x: string) => (x === "" ? "" : String(Math.round(parseFloat(x) * f * 10) / 10));
    setS((p) => ({ ...p, raw: { ...p.raw, unit: u, height: c(p.raw.height), bust: c(p.raw.bust), waist: c(p.raw.waist), hips: c(p.raw.hips) } }));
  };
  const switchWeight = (u: WeightUnit) => {
    if (s.raw.weightUnit === u) return;
    const f = u === "lb" ? 2.20462 : 1 / 2.20462;
    setS((p) => ({ ...p, raw: { ...p.raw, weightUnit: u, weight: p.raw.weight === "" ? "" : String(Math.round(parseFloat(p.raw.weight) * f)) } }));
  };

  const profile: ProfileInput | null = bodyKey && skin
    ? { measurements: m, skin: { depth: skin.depth, undertone: skin.undertone, hex: skin.hex, source: skin.source, vein: skin.vein }, events: s.events }
    : null;

  async function share() {
    if (!bodyKey || !skin) return;
    setSharing(true);
    try {
      const blob = await makeShareCard({
        silhouette: BODY_SHORT[bodyKey], glow: GLOW[skin.undertone], depth: skin.depth, skinHex: skin.hex,
        handle: INSTAGRAM_HANDLE, site: window.location.origin,
      });
      const r = await shareOrDownload(blob);
      track("share_card", { result: r });
    } finally { setSharing(false); }
  }

  if (!loaded) return <div className="wrap"><p className="muted">Loading…</p></div>;

  return (
    <div className="wrap">
      <header style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <h1>Your Bridal Profile</h1>
        <p className="lead">Discover your most flattering silhouette and your natural glow — then unlock personalised South Asian bridal styling for every event.</p>
        <div className="progress" aria-label={`Step ${s.step + 1} of 4`}>
          {STEPS.map((t, i) => <span key={t} className={i <= s.step ? "on" : ""} title={t} />)}
        </div>
        {lastOrder && s.step === 0 && (
          <a className="muted" href={`/pay/${lastOrder.id}?k=${lastOrder.token}`}>Already ordered? Open your report / payment status →</a>
        )}
      </header>

      {s.step === 0 && (
        <div className="card">
          <div className="step-head"><span className="badge">1</span><h2>Your Silhouette</h2></div>
          <p className="muted">Measure over light clothing with the tape level and snug, not tight. Bust: fullest point. Waist: narrowest point. Hips: fullest point. Your height and frame help us tailor proportions — length, volume and embroidery scale — just for you.</p>
          <div className="between">
            <span className="muted">Measurements unit</span>
            <div className="seg">
              <button aria-pressed={s.raw.unit === "in"} onClick={() => switchUnit("in")}>inches</button>
              <button aria-pressed={s.raw.unit === "cm"} onClick={() => switchUnit("cm")}>cm</button>
            </div>
          </div>
          <div className="grid">
            {(["height", "bust", "waist", "hips"] as const).map((k) => (
              <label className="field" key={k}>
                <span>{k[0].toUpperCase() + k.slice(1)} ({s.raw.unit})</span>
                <input
                  type="number" inputMode="decimal" min="0" step="0.1"
                  placeholder={k === "height" ? (s.raw.unit === "in" ? "e.g. 63 (5'3\")" : "e.g. 160") : "0"}
                  value={s.raw[k]}
                  onChange={(e) => setRaw(k, e.target.value)}
                  onBlur={() => setTouched(true)}
                />
              </label>
            ))}
            <label className="field">
              <span>Weight (optional, {s.raw.weightUnit})</span>
              <input type="number" inputMode="decimal" min="0" step="0.1" placeholder="optional"
                value={s.raw.weight} onChange={(e) => setRaw("weight", e.target.value)} onBlur={() => setTouched(true)} />
            </label>
          </div>
          <div className="between">
            <span className="muted">Weight is private and optional — it only helps us choose fabric weight and embroidery scale. It never appears in your results.</span>
            <div className="seg">
              <button aria-pressed={s.raw.weightUnit === "kg"} onClick={() => switchWeight("kg")}>kg</button>
              <button aria-pressed={s.raw.weightUnit === "lb"} onClick={() => switchWeight("lb")}>lb</button>
            </div>
          </div>
          {bodyKey ? (
            <div className="rose" aria-live="polite">
              <div className="label">Your silhouette</div>
              <div className="cinzel" style={{ fontSize: 19 }}>{BODY_NAMES[bodyKey]}</div>
              <div style={{ fontSize: 13, lineHeight: 1.55, color: "var(--soft)" }}>{BODY_SUMMARY[bodyKey]}</div>
            </div>
          ) : touched && m.bust && m.waist && m.hips ? (
            <div className="alert" role="alert">{errs[0]}</div>
          ) : (
            <div className="hint">Enter your height, bust, waist and hips — we&apos;ll reveal your silhouette instantly.</div>
          )}
          <button className="btn btn-primary" disabled={!bodyKey} onClick={() => go(1)}>Next: skin tone →</button>
        </div>
      )}

      {s.step === 1 && (
        <>
          <SkinStep value={s.skin} onChange={(skinState) => setS((p) => ({ ...p, skin: skinState }))} />
          {!skin && <div className="hint">Take a photo or use the live scanner to continue — we&apos;ll read your skin tone for you.</div>}
          <div className="row">
            <button className="btn" onClick={() => go(0)}>← Back</button>
            <button className="btn btn-primary" disabled={!skin} onClick={() => go(2)}>Next: your events →</button>
          </div>
        </>
      )}

      {s.step === 2 && (
        <div className="card">
          <div className="step-head"><span className="badge">3</span><h2>Your Wedding Events</h2></div>
          <p className="muted">Select every event you&apos;re dressing for — your report includes a complete look for each one.</p>
          <div className="row">
            {EVENTS.map((e) => {
              const on = s.events.includes(e);
              return (
                <button key={e} className="chip" aria-pressed={on}
                  onClick={() => setS((p) => ({ ...p, events: on ? p.events.filter((x) => x !== e) : [...p.events, e] }))}>
                  {e}
                </button>
              );
            })}
          </div>
          <div className="row">
            <button className="btn" onClick={() => go(1)}>← Back</button>
            <button className="btn btn-primary" onClick={() => go(3)}>{s.events.length ? "See my result →" : "Skip — see my result →"}</button>
          </div>
        </div>
      )}

      {s.step === 3 && bodyKey && skin && (
        <>
          <div className="card" aria-live="polite">
            <div className="label">Your free result</div>
            <h2 style={{ fontSize: 20 }}>{BODY_SHORT[bodyKey]} Silhouette, {GLOW[skin.undertone]}</h2>
            <div className="grid2">
              <div className="rose">
                <div className="label">Your silhouette</div>
                <div className="cinzel" style={{ fontSize: 17 }}>{BODY_NAMES[bodyKey]}</div>
                <div style={{ fontSize: 13, lineHeight: 1.55 }}>{BODY_SUMMARY[bodyKey]}</div>
              </div>
              <div className="rose">
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div className="swatch" style={{ background: skin.hex, width: 64, height: 64, border: "4px solid #fff", flex: "none" }} />
                  <div>
                    <div className="label">Your skin tone</div>
                    <div className="cinzel" style={{ fontSize: 16 }}>{GLOW[skin.undertone]}</div>
                    <div style={{ fontSize: 13 }}>{skin.depth} · {skin.undertone.toLowerCase()} undertone</div>
                  </div>
                </div>
                <div style={{ fontSize: 13, lineHeight: 1.55 }}>{UNDERTONE_LINE[skin.undertone]}</div>
              </div>
            </div>
            <button className="btn btn-outline" onClick={share} disabled={sharing}>{sharing ? "Creating…" : "Share my result to Instagram Story"}</button>
          </div>

          <div className="card">
            <h2>Your Personal Style Report</h2>
            <p className="muted">{FREE_PILOT ? "Get" : "Unlock"} your complete bridal styling plan — tailored to your silhouette, height, frame, skin tone and events:</p>
            <div className="locked">
              <div className="blur" aria-hidden>
                <div className="grid2">
                  {["Silhouette plan", "Your 8 colours", "Height & proportions", "Fabric & embroidery", "Jewellery & metal", "Makeup palette"].map((t) => (
                    <div className="rose" key={t}><div className="label">{t}</div><div style={{ fontSize: 14 }}>Fitted bodice lehenga with flowing silhouette in shades of emerald and gold with fine zardozi…</div></div>
                  ))}
                </div>
              </div>
              <div className="over">
                <div className="cinzel" style={{ fontSize: 16 }}>{FREE_PILOT ? "✨" : "🔒"} {s.events.length ? `${s.events.length} event look${s.events.length > 1 ? "s" : ""}` : "Your looks"} + 10 sections</div>
                <div className="muted">Silhouette · proportions for your height · 8 colours · fabrics · embroidery · dupatta · jewellery · makeup · checklist · PDF</div>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
              {FREE_PILOT ? (
                <div style={{ textAlign: "center" }}>
                  <div className="price">Free</div>
                  <div className="muted">during our pilot — complete report &amp; PDF, on us 💕</div>
                </div>
              ) : <div className="price">{formatPKR(PRICE_PKR)}</div>}
              {!FREE_PILOT && FOLLOWER_DISCOUNT_PKR > 0 && (
                <div className="muted" style={{ textAlign: "center" }}>
                  Following{INSTAGRAM_HANDLE ? ` @${INSTAGRAM_HANDLE.replace(/^@/, "")}` : " us on Instagram"}? Use the follower code from our Story for <b>{formatPKR(FOLLOWER_DISCOUNT_PKR)} off</b>.
                </div>
              )}
              <button className="btn btn-primary btn-big" onClick={() => { setCheckout(true); track("paywall_open"); }}>Generate my Style</button>
            </div>
          </div>
          <FeedbackBox kind="result" />
          <div className="row"><button className="btn" onClick={() => go(2)}>← Back</button><button className="btn" onClick={() => { localStorage.removeItem(KEY); setS(EMPTY); }}>Start over</button></div>
        </>
      )}

      {checkout && profile && (
        <Checkout
          profile={profile}
          onClose={() => setCheckout(false)}
          onCreated={(id, token) => {
            localStorage.setItem("bp-last-order", JSON.stringify({ id, token }));
            track("order_created");
            router.push(`/${FREE_PILOT ? "r" : "pay"}/${id}?k=${encodeURIComponent(token)}`);
          }}
        />
      )}

      <p className="footer">Your photo never leaves your device. Measurements are saved only when you order, to create your report.</p>
    </div>
  );
}

function Checkout({ profile, onClose, onCreated }: { profile: ProfileInput; onClose: () => void; onCreated: (id: string, token: string) => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [codeOk, setCodeOk] = useState<boolean | null>(null);
  const [amount, setAmount] = useState(PRICE_PKR);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!code.trim()) { setCodeOk(null); setAmount(PRICE_PKR); return; }
    const t = setTimeout(async () => {
      const r = await fetch(`/api/discount?code=${encodeURIComponent(code.trim())}`).then((r) => r.json()).catch(() => null);
      if (r) { setCodeOk(r.valid); setAmount(r.amount); }
    }, 400);
    return () => clearTimeout(t);
  }, [code]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    if (code.trim() && codeOk === false) { setErr("That discount code isn't valid — remove it to continue at full price."); return; }
    setBusy(true);
    try {
      const r = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile, name, email, phone, code: code.trim() || undefined }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Something went wrong.");
      onCreated(j.id, j.token);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Something went wrong.");
      setBusy(false);
    }
  }

  return (
    <div className="modal-back" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit} aria-label="Checkout">
        <div className="between"><h2>{FREE_PILOT ? "Get your report" : "Unlock your report"}</h2><button type="button" className="btn" onClick={onClose} aria-label="Close">✕</button></div>
        {FREE_PILOT ? (
          <div className="muted">Free during our pilot. Tell us where to reach you and your report opens straight away.</div>
        ) : (
          <div>
            {amount < PRICE_PKR && <span className="strike">{formatPKR(PRICE_PKR)}</span>}
            <span className="price">{formatPKR(amount)}</span>
          </div>
        )}
        <label className="field"><span>Your name</span><input required value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
        <label className="field"><span>Email</span><input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
        <label className="field"><span>WhatsApp number</span><input required type="tel" placeholder="03XX XXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" /></label>
        {!FREE_PILOT && (
          <label className="field">
            <span>Follower discount code (optional)</span>
            <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} aria-invalid={codeOk === false} />
          </label>
        )}
        {codeOk === true && <div className="okbox">Follower discount applied — you save {formatPKR(PRICE_PKR - amount)} 💕</div>}
        {codeOk === false && <div className="alert">That code isn&apos;t valid.</div>}
        {err && <div className="alert" role="alert">{err}</div>}
        <button className="btn btn-primary btn-big" disabled={busy}>{busy ? (FREE_PILOT ? "Creating your report…" : "Please wait…") : FREE_PILOT ? "Generate my report" : `Continue to payment · ${formatPKR(amount)}`}</button>
        <p className="muted" style={{ textAlign: "center" }}>{FREE_PILOT ? "Your report opens on the next screen, with a PDF to download." : "Pay by RAAST, JazzCash, Easypaisa or any bank app. Once confirmed, you download your report as a PDF right here."}</p>
      </form>
    </div>
  );
}
