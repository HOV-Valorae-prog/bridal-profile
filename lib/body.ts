// Silhouette classification. Shared by the browser (live preview) and the
// server (which re-computes it, so the paid report never trusts the client).
//
// Language rule: use the standard silhouette names a tailor uses, described
// neutrally in terms of proportion and clothing — never judging or objectifying.

export type Unit = "in" | "cm";
export type WeightUnit = "kg" | "lb";
export type BodyKey = "hourglass" | "pear" | "apple" | "rectangle" | "inverted";

export const BODY_NAMES: Record<BodyKey, string> = {
  hourglass: "Hourglass Silhouette",
  pear: "Pear Silhouette",
  apple: "Apple Silhouette",
  rectangle: "Rectangle Silhouette",
  inverted: "Inverted Triangle Silhouette",
};

/** Short name, for headlines. */
export const BODY_SHORT: Record<BodyKey, string> = {
  hourglass: "Hourglass",
  pear: "Pear",
  apple: "Apple",
  rectangle: "Rectangle",
  inverted: "Inverted Triangle",
};

/** Alternative names tailors also use. */
export const DESIGNER_TERM: Record<BodyKey, string> = {
  hourglass: "hourglass",
  pear: "pear or triangle",
  apple: "apple or round",
  rectangle: "rectangle or straight",
  inverted: "inverted triangle",
};

export const BODY_SUMMARY: Record<BodyKey, string> = {
  hourglass: "Bust and hips are similar in width, with a defined waist. Fitted cuts that follow the waist suit you.",
  pear: "Hips are wider than the shoulders. Detail on the choli and a flowing A-line skirt balance your look.",
  apple: "Your frame is fuller through the middle. Long, vertical lines and empire cuts suit you.",
  rectangle: "Shoulders, waist and hips are close in width. Layers, peplums and texture add shape.",
  inverted: "Shoulders are broader than the hips. Volume in the skirt and simple necklines balance your look.",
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
