// Skin tone: optional camera/photo reading (runs only in the browser — no
// image ever leaves the device) blended with a short undertone quiz.

export type Undertone = "Warm" | "Cool" | "Neutral";
export type Depth = "Light" | "Light-Medium" | "Medium / Wheatish" | "Tan" | "Rich Brown" | "Deep";

export const DEPTHS: { name: Depth; hex: string }[] = [
  { name: "Light", hex: "#F3D9C6" },
  { name: "Light-Medium", hex: "#E8C3A4" },
  { name: "Medium / Wheatish", hex: "#D4A57E" },
  { name: "Tan", hex: "#B9835A" },
  { name: "Rich Brown", hex: "#8D5A3B" },
  { name: "Deep", hex: "#5C3A26" },
];

export const isDeep = (d: string) => d === "Tan" || d === "Rich Brown" || d === "Brown" || d === "Deep";

/** A flattering name for each undertone. */
export const GLOW: Record<Undertone, string> = { Warm: "Golden Glow", Cool: "Rosy Glow", Neutral: "Luminous Glow" };
export const UNDERTONE_LINE: Record<Undertone, string> = {
  Warm: "Your skin has warm, golden undertones — gold, ivory and rich earthy jewel tones make you radiate.",
  Cool: "Your skin has cool, rosy undertones — silver, pearl and berry-to-sapphire jewel tones make you radiate.",
  Neutral: "Your skin has a beautiful balance of warm and cool — you can wear an unusually wide range of colours.",
};

/** Optional refinement questions. Each answer scores -1 (cool), 0 (neutral) or +1 (warm). */
export const QUIZ = [
  {
    id: "metal",
    q: "Which jewellery makes your skin look brighter?",
    options: [
      { label: "Silver / platinum", score: -1 },
      { label: "Gold", score: 1 },
      { label: "Both look good", score: 0 },
    ],
  },
  {
    id: "sun",
    q: "In the sun, your skin usually…",
    options: [
      { label: "Goes pink first", score: -1 },
      { label: "Turns golden easily", score: 1 },
      { label: "A little pink, then golden", score: 0 },
    ],
  },
  {
    id: "white",
    q: "Which looks lovelier next to your face?",
    options: [
      { label: "Pure, bright white", score: -1 },
      { label: "Ivory / cream", score: 1 },
      { label: "Both are lovely", score: 0 },
    ],
  },
] as const;

export type QuizAnswers = Partial<Record<(typeof QUIZ)[number]["id"], number>>;

export interface CameraReading {
  hex: string;
  ita: number;
  depth: Depth;
  /** -1..+1 lean from camera (hue + vein contrast) */
  lean: number;
  vein: string;
}

export interface SkinResult {
  depth: Depth;
  undertone: Undertone;
  deep: boolean;
  hex: string;
  source: "camera" | "photo";
  vein?: string;
  confidence: "high" | "medium";
}

export function depthHex(d: Depth) {
  return DEPTHS.find((x) => x.name === d)?.hex ?? "#D4A57E";
}

/**
 * The reading decides; optional answers refine it. The camera counts double
 * (it is the measurement), the answers break ties and correct weak readings.
 */
export function blendSkin(cam: CameraReading, source: "camera" | "photo", answers: QuizAnswers = {}): SkinResult {
  const vals = Object.values(answers).filter((v): v is number => typeof v === "number");
  const quiz = vals.reduce((a, b) => a + b, 0); // -3..3
  const total = cam.lean * 2 + quiz;
  const undertone: Undertone = total <= -1 ? "Cool" : total >= 1 ? "Warm" : "Neutral";
  const agree = vals.length > 0 && (Math.sign(quiz) === Math.sign(cam.lean) || cam.lean === 0);
  return {
    depth: cam.depth,
    undertone,
    deep: isDeep(cam.depth),
    hex: cam.hex,
    source,
    vein: cam.vein,
    confidence: agree && vals.length === QUIZ.length ? "high" : "medium",
  };
}

// ---------------- browser-only image analysis ----------------

export interface Sample {
  ratio: number; // fraction of centre pixels that look like skin
  rgb: [number, number, number];
  vein: [number, number, number] | null;
  sides: [number, number]; // left/right brightness, to detect uneven light
}

/** Sample the centre 40% of an image/video frame. */
export function sampleFrame(src: CanvasImageSource, canvas: HTMLCanvasElement): Sample {
  canvas.width = 160;
  canvas.height = 120;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(src, 0, 0, 160, 120);
  const x0 = 48, x1 = 112, y0 = 36, y1 = 84, W = x1 - x0;
  const px = ctx.getImageData(x0, y0, W, y1 - y0).data;
  let n = 0, tot = 0;
  const L = [0, 0], C = [0, 0];
  const R: number[] = [], G: number[] = [], B: number[] = [];
  const P: [number, number, number, number][] = [];
  for (let i = 0; i < px.length; i += 4) {
    tot++;
    const r = px[i], g = px[i + 1], b = px[i + 2];
    const cb = 128 - 0.1687 * r - 0.3313 * g + 0.5 * b;
    const cr = 128 + 0.5 * r - 0.4187 * g - 0.0813 * b;
    const y = 0.299 * r + 0.587 * g + 0.114 * b;
    if (cb >= 77 && cb <= 127 && cr >= 133 && cr <= 173 && y > 40 && y < 245) {
      n++;
      const side = (i / 4) % W < W / 2 ? 0 : 1;
      L[side] += y; C[side]++;
      R.push(r); G.push(g); B.push(b);
      P.push([y, r, g, b]);
    }
  }
  const med = (a: number[]) => { a.sort((p, q) => p - q); return a[a.length >> 1] || 0; };
  P.sort((p, q) => p[0] - q[0]);
  const dk = P.slice(0, Math.max(1, Math.floor(P.length * 0.15)));
  const vein = P.length
    ? ([1, 2, 3].map((j) => dk.reduce((t, p) => t + p[j], 0) / dk.length) as [number, number, number])
    : null;
  return {
    ratio: tot ? n / tot : 0,
    rgb: [med(R), med(G), med(B)],
    vein,
    sides: C[0] && C[1] ? [L[0] / C[0], L[1] / C[1]] : [0, 0],
  };
}

export type LightCheck = { grade: "A1" | "B" | "C" | "—"; text: string; ok: boolean };

export function checkLight(s: Sample, faceSeen = false): LightCheck {
  const Y = 0.299 * s.rgb[0] + 0.587 * s.rgb[1] + 0.114 * s.rgb[2];
  const diff = Math.abs(s.sides[0] - s.sides[1]) / Math.max(1, (s.sides[0] + s.sides[1]) / 2);
  if (faceSeen) return { grade: "—", text: "Face detected — point the camera at your inner wrist instead", ok: false };
  if (s.ratio < 0.35) return { grade: "—", text: "Place your inner wrist, palm up, inside the frame", ok: false };
  if (Y < 85) return { grade: "C", text: "Too dark — move towards a window or daylight", ok: false };
  if (Y > 205) return { grade: "C", text: "Too bright — step out of direct glare", ok: false };
  if (diff > 0.14) return { grade: "B", text: "Uneven light — light your wrist evenly, avoid shadows", ok: false };
  return { grade: "A1", text: "Perfect light — hold still…", ok: true };
}

const lin = (c: number) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
function toLab(q: number[]): [number, number, number] {
  const r = lin(q[0]), g = lin(q[1]), b = lin(q[2]);
  const X = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047;
  const Y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const Z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883;
  return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
}

export function analyseReading(rgb: number[], vn: number[] | null): CameraReading {
  const [L, a, b] = toLab(rgb);
  const ita = (Math.atan2(L - 50, b) * 180) / Math.PI;
  const hue = (Math.atan2(b, a) * 180) / Math.PI;
  const depth: Depth =
    ita > 55 ? "Light" : ita > 41 ? "Light-Medium" : ita > 28 ? "Medium / Wheatish" : ita > 10 ? "Tan" : ita > -30 ? "Rich Brown" : "Deep";
  let vs = 0, vein = "Blue-green (mixed)";
  if (vn) {
    const sk = toLab(rgb), vl = toLab(vn);
    const da = vl[1] - sk[1], db = vl[2] - sk[2];
    if (db < -3 && da > -1.5) { vs = -1; vein = "Blue / purple"; }
    else if (da < -1.5 && db > -3) { vs = 1; vein = "Green / olive"; }
  }
  const hs = hue < 52 ? -1 : hue > 62 ? 1 : 0;
  const lean = Math.max(-1, Math.min(1, (hs + vs * 1.5) / 2));
  const hex = "#" + rgb.map((x) => ("0" + Math.round(x).toString(16)).slice(-2)).join("").toUpperCase();
  return { hex, ita: Math.round(ita), depth, lean, vein };
}
