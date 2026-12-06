"use client";
import { useEffect, useRef, useState } from "react";
import {
  DEPTHS, QUIZ, analyseReading, checkLight, sampleFrame,
  type CameraReading, type Depth, type LightCheck, type QuizAnswers,
} from "@/lib/skin";

const NEED = 24;

export interface SkinState {
  cam: CameraReading | null;
  camSource: "camera" | "photo" | null;
  depth: Depth | null;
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
    onChange({ ...v, cam: reading, camSource: source, depth: reading.depth });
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
  return (
    <div className="card">
      <div className="step-head"><span className="badge">2</span><h2>Skin Tone & Undertone</h2></div>
      <p className="muted">
        Two parts: an optional reading of your inner wrist, then four quick questions. Together they give a far more
        reliable undertone than either alone. Photos never leave your phone — all analysis happens on your device.
      </p>

      {inApp && (
        <div className="banner">
          You&apos;re in Instagram&apos;s browser, which often blocks the live camera. <b>Take or upload a photo</b> works
          fine — or tap <b>•••</b> → <b>Open in browser</b> for the live scanner.
        </div>
      )}

      <div className="inner">
        <div className="label">Part 1 · Wrist reading (optional, recommended)</div>
        {mode === "live" ? (
          <>
            <div className="cam">
              <video ref={video} style={{ transform: facing === "user" ? "scaleX(-1)" : undefined }} />
              <div className="frame" aria-hidden />
              <div className="top">INNER WRIST, PALM UP — NO FACE</div>
              <div className="msg" aria-live="polite">{light.text}</div>
            </div>
            <div className="bar"><div style={{ width: prog + "%" }} /></div>
            <div className="muted">Lighting grade: <b style={{ color: light.ok ? "var(--ok)" : "var(--err)" }}>{light.grade}</b> — locks in after {NEED} steady frames ({prog}%).</div>
            <div className="row">
              <button className="btn" onClick={() => start(facing === "user" ? "environment" : "user")}>Switch camera</button>
              <button className="btn" onClick={() => { halt(); setMode("idle"); }}>Stop</button>
            </div>
          </>
        ) : (
          <>
            <p className="muted">Hold your inner wrist, palm up, in soft daylight. Remove watches and bangles. No face needed.</p>
            {mode === "error" && <div className="alert" role="alert">{msg}</div>}
            {v.cam && (
              <div className="row" aria-live="polite">
                <div className="swatch" style={{ background: v.cam.hex, width: 48, height: 48 }} />
                <div style={{ fontSize: 13 }}>
                  ✓ Reading captured ({v.camSource}) · {v.cam.depth} · veins: {v.cam.vein}
                </div>
              </div>
            )}
            <div className="row">
              <label className="btn btn-primary" style={{ cursor: "pointer" }}>
                📷 Take or upload a photo
                <input type="file" accept="image/*" capture="environment" onChange={fromPhoto} style={{ display: "none" }} />
              </label>
              <button className="btn btn-outline" onClick={() => start("environment")}>{v.cam ? "Retake with" : "Use"} live scanner</button>
            </div>
          </>
        )}
      </div>

      <div className="inner">
        <div className="label">Part 2 · Your skin depth</div>
        <p className="muted">{v.cam ? "We pre-selected this from your reading — adjust if it looks off." : "Tap the shade closest to your skin (inner arm, in daylight)."}</p>
        <div className="depths">
          {DEPTHS.map((d) => (
            <button key={d.name} className="depth" aria-pressed={v.depth === d.name} onClick={() => onChange({ ...v, depth: d.name })}>
              <i style={{ background: d.hex }} />
              {d.name}
            </button>
          ))}
        </div>
      </div>

      <div className="inner">
        <div className="label">Part 3 · Undertone questions</div>
        {QUIZ.map((q) => (
          <div className="quiz-q" key={q.id}>
            <div>{q.q}</div>
            <div className="row">
              {q.options.map((o) => (
                <button
                  key={o.label}
                  className="chip"
                  aria-pressed={v.answers[q.id] === o.score}
                  onClick={() => onChange({ ...v, answers: { ...v.answers, [q.id]: o.score } })}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
