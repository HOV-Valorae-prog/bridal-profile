// Silhouette classification. Shared by the browser (live preview) and the
// server (which re-computes it, so the paid report never trusts the client).
//
// Language rule: we never call a bride a fruit or a shape. Each silhouette
// has a flattering name; the designer's term appears only in the paid report
// (so she can use it with her tailor).

export type Unit = "in" | "cm";
export type WeightUnit = "kg" | "lb";
export type BodyKey = "hourglass" | "pear" | "apple" | "rectangle" | "inverted";

export const BODY_NAMES: Record<BodyKey, string> = {
  hourglass: "The Balanced Silhouette",
  pear: "The Graceful Silhouette",
  apple: "The Elegant Silhouette",
  rectangle: "The Statuesque Silhouette",
  inverted: "The Poised Silhouette",
};

/** Short name without "The", for headlines. */
export const BODY_SHORT: Record<BodyKey, string> = {
  hourglass: "Balanced",
  pear: "Graceful",
  apple: "Elegant",
  rectangle: "Statuesque",
  inverted: "Poised",
};

/** The industry term — shown only inside the paid report, for her tailor. */
export const DESIGNER_TERM: Record<BodyKey, string> = {
  hourglass: "hourglass",
  pear: "pear / triangle",
  apple: "apple / round",
  rectangle: "rectangle / straight",
  inverted: "inverted triangle",
};

export const BODY_SUMMARY: Record<BodyKey, string> = {
  hourglass: "Your bust and hips are beautifully in proportion, with a naturally defined waist.",
  pear: "You have a softly defined waist and lovely curves through the hips, with delicate shoulders.",
  apple: "You have a gracious upper body, often with slender arms and legs — long, flowing lines look stunning on you.",
  rectangle: "Your shoulders, waist and hips flow in a sleek, even line — a frame that carries volume and layers beautifully.",
  inverted: "You have beautifully defined shoulders and slender hips — a naturally confident, upright frame.",
};

export interface Measurements {
  unit: Unit;
  bust: number;
  waist: number;
  hips: number;
  height: number; // same unit as the others
  weight?: number; // optional
  weightUnit?: WeightUnit;
}

// Sensible human ranges in inches / kg.
const RANGE = { bust: [24, 70], waist: [18, 70], hips: [26, 75], height: [48, 80] } as const;
const KG_RANGE = [30, 200] as const;

export const toInches = (v: number, unit: Unit) => (unit === "cm" ? v / 2.54 : v);
export const toKg = (v: number, unit: WeightUnit = "kg") => (unit === "lb" ? v * 0.45359237 : v);

/** Returns a list of problems (empty = valid). */
export function validateMeasurements(m: Measurements): string[] {
  const errs: string[] = [];
  const u = m.unit === "cm" ? "cm" : "in";
  const show = (inches: number) => (u === "cm" ? Math.round(inches * 2.54) : inches);
  for (const k of ["height", "bust", "waist", "hips"] as const) {
    const v = toInches(m[k], m.unit);
    if (!Number.isFinite(v) || v <= 0) errs.push(`Please enter your ${k}.`);
    else if (v < RANGE[k][0] || v > RANGE[k][1])
      errs.push(`Please double-check your ${k} (we expect ${show(RANGE[k][0])}–${show(RANGE[k][1])} ${u}).`);
  }
  if (m.weight) {
    const kg = toKg(m.weight, m.weightUnit);
    const wu = m.weightUnit === "lb" ? "lb" : "kg";
    const showW = (k: number) => (wu === "lb" ? Math.round(k / 0.45359237) : k);
    if (kg < KG_RANGE[0] || kg > KG_RANGE[1])
      errs.push(`Please double-check your weight (we expect ${showW(KG_RANGE[0])}–${showW(KG_RANGE[1])} ${wu}).`);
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
  if (wa > bu * 1.02 || wa > hi * 1.02 || (wb > 0.86 && wh > 0.86)) return "apple";
  if (bh >= 0.95 && bh <= 1.05 && wb <= 0.78 && wh <= 0.78) return "hourglass";
  if (hi / bu > 1.05) return "pear";
  if (bu / hi > 1.05) return "inverted";
  return "rectangle";
}

export type HeightBand = "petite" | "average" | "tall";
export function heightBand(m: Measurements): HeightBand {
  const h = toInches(m.height, m.unit);
  if (h < 62) return "petite"; // under 5'2"
  if (h > 67) return "tall"; // over 5'7"
  return "average";
}

/**
 * Frame / build, used only internally to tune fabric weight, embroidery scale
 * and volume. Never shown to the bride as a number or a label.
 */
export type Build = "slender" | "medium" | "full" | "unknown";
export function buildBand(m: Measurements): Build {
  if (!m.weight || !m.height) return "unknown";
  const hM = toInches(m.height, m.unit) * 0.0254;
  const idx = toKg(m.weight, m.weightUnit) / (hM * hM);
  if (idx < 19) return "slender";
  if (idx < 26) return "medium";
  return "full";
}

export function heightText(m: Measurements): string {
  const inches = toInches(m.height, m.unit);
  const ft = Math.floor(inches / 12);
  const inch = Math.round(inches - ft * 12);
  return inch === 12 ? `${ft + 1}'0"` : `${ft}'${inch}"`;
}
