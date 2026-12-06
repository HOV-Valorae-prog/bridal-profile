// Body type classification. Shared by the browser (live preview) and the
// server (which re-computes it, so the paid report never trusts the client).

export type Unit = "in" | "cm";
export type BodyKey = "hourglass" | "pear" | "apple" | "rectangle" | "inverted";

export const BODY_NAMES: Record<BodyKey, string> = {
  hourglass: "Hourglass",
  pear: "Pear",
  apple: "Apple",
  rectangle: "Rectangle",
  inverted: "Inverted Triangle",
};

export const BODY_SUMMARY: Record<BodyKey, string> = {
  hourglass: "Bust and hips are balanced with a clearly defined waist.",
  pear: "Hips are fuller than the bust, with a defined waist.",
  apple: "Weight is carried around the midsection, with slimmer legs and arms.",
  rectangle: "Bust, waist and hips are similar in width — a sleek, straight frame.",
  inverted: "Shoulders and bust are broader than the hips.",
};

export interface Measurements {
  unit: Unit;
  bust: number;
  waist: number;
  hips: number;
  height?: number; // optional, same unit as the others
}

// Sensible human ranges in inches.
const RANGE = { bust: [24, 70], waist: [18, 70], hips: [26, 75], height: [48, 80] } as const;

export const toInches = (v: number, unit: Unit) => (unit === "cm" ? v / 2.54 : v);

/** Returns a list of problems (empty = valid). */
export function validateMeasurements(m: Measurements): string[] {
  const errs: string[] = [];
  const u = m.unit === "cm" ? "cm" : "in";
  const show = (inches: number) => (u === "cm" ? Math.round(inches * 2.54) : inches);
  for (const k of ["bust", "waist", "hips"] as const) {
    const v = toInches(m[k], m.unit);
    if (!Number.isFinite(v) || v <= 0) errs.push(`Please enter your ${k}.`);
    else if (v < RANGE[k][0] || v > RANGE[k][1])
      errs.push(`Your ${k} looks unusual — please check it (expected ${show(RANGE[k][0])}–${show(RANGE[k][1])} ${u}).`);
  }
  if (m.height) {
    const h = toInches(m.height, m.unit);
    if (h < RANGE.height[0] || h > RANGE.height[1])
      errs.push(`Your height looks unusual — please check it (expected ${show(RANGE.height[0])}–${show(RANGE.height[1])} ${u}).`);
  }
  return errs;
}

export function classifyBody(m: Measurements): BodyKey {
  const bu = toInches(m.bust, m.unit);
  const wa = toInches(m.waist, m.unit);
  const hi = toInches(m.hips, m.unit);
  const bh = bu / hi;
  const wb = wa / bu;
  const wh = wa / hi;
  // Apple: waist at/above bust or hips, or a barely-defined waist.
  if (wa > bu * 1.02 || wa > hi * 1.02 || (wb > 0.86 && wh > 0.86)) return "apple";
  // Hourglass: balanced bust/hips (within ~5%) and a waist at least ~22% smaller.
  if (bh >= 0.95 && bh <= 1.05 && wb <= 0.78 && wh <= 0.78) return "hourglass";
  if (hi / bu > 1.05) return "pear";
  if (bu / hi > 1.05) return "inverted";
  return "rectangle";
}

export type HeightBand = "petite" | "average" | "tall" | "unknown";
export function heightBand(m: Measurements): HeightBand {
  if (!m.height) return "unknown";
  const h = toInches(m.height, m.unit);
  if (h < 62) return "petite"; // under 5'2"
  if (h > 67) return "tall"; // over 5'7"
  return "average";
}

export function ratioText(m: Measurements): string {
  const r = (x: number) => (x / m.hips).toFixed(2);
  return `${r(m.bust)} : ${r(m.waist)} : 1.00`;
}
