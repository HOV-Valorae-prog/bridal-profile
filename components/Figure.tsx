"use client";
import { useEffect, useRef, useState } from "react";

// A dress-form figure that morphs as bust / waist / hips are typed in,
// with guide lines showing where to measure (the focused one glows).
type Part = "height" | "bust" | "waist" | "hips" | null;

const BASE = { bust: 36, waist: 29, hips: 39 };

export default function Figure({ bust, waist, hips, focus }: { bust: number; waist: number; hips: number; focus: Part }) {
  const target = {
    bust: bust > 0 ? bust : BASE.bust,
    waist: waist > 0 ? waist : BASE.waist,
    hips: hips > 0 ? hips : BASE.hips,
  };
  const [cur, setCur] = useState(target);
  const raf = useRef(0);
  const curRef = useRef(cur);
  curRef.current = cur;

  useEffect(() => {
    cancelAnimationFrame(raf.current);
    const from = curRef.current;
    const t0 = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / 450);
      const e = 1 - Math.pow(1 - k, 3);
      setCur({
        bust: from.bust + (target.bust - from.bust) * e,
        waist: from.waist + (target.waist - from.waist) * e,
        hips: from.hips + (target.hips - from.hips) * e,
      });
      if (k < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target.bust, target.waist, target.hips]);

  // normalise to the largest measurement so the figure always fits
  const max = Math.max(cur.bust, cur.waist, cur.hips) || 1;
  const W = 46; // max half-width
  const b = Math.max(14, (cur.bust / max) * W);
  const w = Math.max(10, (cur.waist / max) * W * 0.92);
  const h = Math.max(14, (cur.hips / max) * W);
  const cx = 60;
  const sh = b * 0.82; // shoulders follow bust
  const yS = 34, yB = 58, yW = 92, yH = 124, yEnd = 150;

  const d = [
    `M ${cx - 7} 18`, `L ${cx - 7} 26`,
    `C ${cx - 14} 28, ${cx - sh} 28, ${cx - sh} ${yS}`,
    `C ${cx - b} ${yS + 10}, ${cx - b} ${yB - 6}, ${cx - b} ${yB}`,
    `C ${cx - b} ${yB + 14}, ${cx - w} ${yW - 12}, ${cx - w} ${yW}`,
    `C ${cx - w} ${yW + 12}, ${cx - h} ${yH - 14}, ${cx - h} ${yH}`,
    `C ${cx - h} ${yH + 10}, ${cx - h * 0.9} ${yEnd - 6}, ${cx - h * 0.85} ${yEnd}`,
    `L ${cx + h * 0.85} ${yEnd}`,
    `C ${cx + h * 0.9} ${yEnd - 6}, ${cx + h} ${yH + 10}, ${cx + h} ${yH}`,
    `C ${cx + h} ${yH - 14}, ${cx + w} ${yW + 12}, ${cx + w} ${yW}`,
    `C ${cx + w} ${yW - 12}, ${cx + b} ${yB + 14}, ${cx + b} ${yB}`,
    `C ${cx + b} ${yB - 6}, ${cx + b} ${yS + 10}, ${cx + sh} ${yS}`,
    `C ${cx + sh} 28, ${cx + 14} 28, ${cx + 7} 26`,
    `L ${cx + 7} 18`, "Z",
  ].join(" ");

  const line = (y: number, half: number, part: Part, label: string) => {
    const on = focus === part;
    return (
      <g className={`fig-line${on ? " on" : ""}`}>
        <ellipse cx={cx} cy={y} rx={half + 3} ry={3.2} />
        <text x={cx + W + 12} y={y + 4}>{label}</text>
      </g>
    );
  };

  return (
    <svg className="figure" viewBox="0 0 160 176" role="img" aria-label="Where to measure: bust, waist and hips">
      <line x1={cx} y1={6} x2={cx} y2={18} className="fig-stand" />
      <path d={d} className="fig-body" />
      <line x1={cx} y1={yEnd} x2={cx} y2={170} className="fig-stand" />
      <line x1={cx - 16} y1={170} x2={cx + 16} y2={170} className="fig-stand" />
      {line(yB, b, "bust", "Bust")}
      {line(yW, w, "waist", "Waist")}
      {line(yH, h, "hips", "Hips")}
      <g className={`fig-line h${focus === "height" ? " on" : ""}`}>
        <line x1={12} y1={8} x2={12} y2={170} />
        <text x={4} y={92} transform="rotate(-90 8 92)">Height</text>
      </g>
    </svg>
  );
}
