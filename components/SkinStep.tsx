"use client";
import { useEffect, useRef, useState } from "react";
import {
  GLOW, QUIZ, UNDERTONE_LINE, analyseReading, blendSkin, checkLight, sampleFrame,
  type CameraReading, type LightCheck, type QuizAnswers,
} from "@/lib/skin";
import Icon from "./Icons";

const NEED = 24;

export interface SkinState {
  cam: CameraReading | null;
  camSource: "camera" | "photo" | null;
  answers: QuizAnswers;
}

export default function SkinStep({ value, onChange }: { value: SkinState; onChange: (v: SkinState) => void }) {
  const [mode, setMode] = useState<"idle" | "live" | "error">("idle");
  const [facing, setFacing] = useState<"user" | "environment">("environment");
  const [msg, setMsg] = useState("");
  const [light, setLight] = useState<LightCheck>({ grade: "—", text: "Starting camera…", ok: false });
  const [prog, setProg] = useState(0);
  const [inApp, setInApp] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const samples = useRef<{ rgb: number[]; vein: number[] }[]>([]);
  const valRef = useRef(value);
  valRef.current = value;

  useEffect(() => {
    const ua = navigator.userAgent || "";
    setInApp(/Instagram|FBAN|FBAV|TikTok|Snapchat/i.test(ua));
    return halt;
  }, []);

  function halt() {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
  }

  const cv = () => (canvas.current ??= document.createElement("canvas"));

  function accept(reading: CameraReading, source: "camera" | "photo") {
    const v = valRef.current;
    onChange({ ...v, cam: reading, camSource: source });
  }

  async function start(f: "user" | "environment") {
    halt();
    samples.current = [];
    setProg(0);
    if (!navigator.mediaDevices?.getUserMedia) {
      setMode("error");
      setMsg(inApp
        ? "Instagram's browser blocks the live camera. Use “Take or upload a photo” below, or open this page in Safari/Chrome (tap ••• → Open in browser)."
        : "Live camera isn't available here. Use “Take or upload a photo” below instead.");
      return;
    }
    setFacing(f);
    setMode("live");
    setLight({ grade: "—", text: "Starting camera…", ok: false });
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: f }, width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      });
      const v = video.current!;
      v.muted = true;
      v.playsInline = true;
      v.srcObject = stream.current;
      await v.play();
      timer.current = setInterval(tick, 160);
    } catch (e) {
      halt();
      setMode("error");
      const name = e instanceof Error ? e.name : "blocked";
      setMsg(`We couldn't open the camera (${name}). Allow camera access, or use “Take or upload a photo” below.`);
    }
  }

  function tick() {
    const v = video.current;
    if (!v || !v.videoWidth) return;
    const s = sampleFrame(v, cv());
    const l = checkLight(s);
    setLight(l);
    if (l.ok && s.vein) {
      samples.current.push({ rgb: s.rgb, vein: s.vein });
      if (samples.current.length >= NEED) {
        const med = (k: number, key: "rgb" | "vein") => {
          const a = samples.current.map((p) => p[key][k]).sort((x, y) => x - y);
          return a[a.length >> 1];
        };
        const reading = analyseReading([0, 1, 2].map((k) => med(k, "rgb")), [0, 1, 2].map((k) => med(k, "vein")));
        halt();
        setMode("idle");
        setProg(100);
        accept(reading, "camera");
        return;
      }
    } else if (samples.current.length > 0) samples.current.shift();
    setProg(Math.round((samples.current.length / NEED) * 100));
  }

  function fromPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = 160; c.height = 120;
      const side = Math.min(img.width, (img.height * 4) / 3);
      c.getContext("2d")!.drawImage(img, (img.width - side) / 2, (img.height - side * 0.75) / 2, side, side * 0.75, 0, 0, 160, 120);
      URL.revokeObjectURL(img.src);
      const s = sampleFrame(c, cv());
      const l = checkLight(s);
      if (!l.ok) {
        setMode("error");
        setMsg(`We couldn't read that photo: ${l.text.toLowerCase()}. Try again with your inner wrist in the centre of the photo, in soft daylight.`);
        return;
      }
      setMode("idle");
      accept(analyseReading(s.rgb, s.vein), "photo");
    };
    img.onerror = () => { setMode("error"); setMsg("That file couldn't be opened. Please try another photo."); };
    img.src = URL.createObjectURL(file);
  }

  const v = value;
  const result = v.cam && v.camSource ? blendSkin(v.cam, v.camSource, v.answers) : null;
  const answeredCount = Object.keys(v.answers).length;
  return (
    <div className="card">
      <div className="step-head"><span className="badge">2</span><h2>Your Glow</h2></div>
      <p className="tip"><Icon name="lock" size={16} /> A photo of your inner wrist · stays on your phone</p>

      {inApp && (
        <div className="banner">
          In Instagram? Use <b>Take a photo</b> — or <b>•••</b> → <b>Open in browser</b> for the live scanner.
        </div>
      )}

      <div className="inner">
        {mode === "live" ? (
          <>
            <div className="cam">
              <video ref={video} style={{ transform: facing === "user" ? "scaleX(-1)" : undefined }} />
              <div className="frame" aria-hidden />
              <div className="top">INNER WRIST, PALM UP</div>
              <div className="msg" aria-live="polite">{light.text}</div>
            </div>
            <div className="bar"><div style={{ width: prog + "%" }} /></div>
            <div className="muted">Light: <b style={{ color: light.ok ? "var(--ok)" : "var(--err)" }}>{light.grade === "A1" ? "perfect" : light.grade === "—" ? "waiting" : "adjust"}</b> · hold still {prog}%</div>
            <div className="row">
              <button className="btn" onClick={() => start(facing === "user" ? "environment" : "user")}>Switch camera</button>
              <button className="btn" onClick={() => { halt(); setMode("idle"); }}>Cancel</button>
            </div>
          </>
        ) : result ? (
          <div className="rose step-anim" aria-live="polite">
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div className="swatch pop" style={{ background: result.hex, width: 64, height: 64, border: "4px solid #fff", flex: "none" }} />
              <div>
                <div className="label">Your skin tone</div>
                <div className="cinzel" style={{ fontSize: 17 }}>{GLOW[result.undertone]}</div>
                <div style={{ fontSize: 13 }}>{result.depth} · {result.undertone.toLowerCase()} undertone</div>
              </div>
            </div>
            <div className="small">{UNDERTONE_LINE[result.undertone]}</div>
            <div className="row">
              <label className="btn" style={{ cursor: "pointer" }}>
                Retake photo
                <input type="file" accept="image/*" capture="environment" onChange={fromPhoto} style={{ display: "none" }} />
              </label>
              <button className="btn" onClick={() => start("environment")}>Use live scanner</button>
            </div>
          </div>
        ) : (
          <>
            <div className="tips3 stagger">
              <div><span className="inc-icon"><Icon name="sun" size={24} /></span>Soft daylight</div>
              <div><span className="inc-icon"><Icon name="bangle" size={24} /></span>No bangles</div>
              <div><span className="inc-icon"><Icon name="hand" size={24} /></span>Wrist, palm up</div>
            </div>
            {mode === "error" && <div className="alert" role="alert">{msg}</div>}
            <div className="row">
              <label className="btn btn-primary" style={{ cursor: "pointer" }}>
                📷 Take a photo
                <input type="file" accept="image/*" capture="environment" onChange={fromPhoto} style={{ display: "none" }} />
              </label>
              <button className="btn btn-outline" onClick={() => start("environment")}>Use live scanner</button>
            </div>
          </>
        )}
      </div>

      {result && (
        <details className="inner fold">
          <summary><span className="label">Fine-tune · optional</span><span className="muted">{answeredCount}/{QUIZ.length}</span></summary>
          {QUIZ.map((q) => (
            <div className="quiz-q" key={q.id}>
              <div>{q.q}</div>
              <div className="row">
                {q.options.map((o) => {
                  const on = v.answers[q.id] === o.score;
                  return (
                    <button
                      key={o.label}
                      className="chip"
                      aria-pressed={on}
                      onClick={() => {
                        const answers = { ...v.answers };
                        if (on) delete answers[q.id];
                        else answers[q.id] = o.score;
                        onChange({ ...v, answers });
                      }}
                    >
                      {o.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </details>
      )}
    </div>
  );
}
