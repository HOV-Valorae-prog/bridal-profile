// The profile a bride submits, its validation, and prices.
import { classifyBody, validateMeasurements, type Measurements, type BodyKey } from "./body";
import { DEPTHS, isDeep, type Depth, type Undertone } from "./skin";

export const EVENTS = ["Mehndi", "Mayun / Haldi", "Nikah", "Barat", "Walima", "Engagement", "Reception", "Dholki"] as const;
export type EventName = (typeof EVENTS)[number];

/** Free pilot: no payment, the report is generated straight away.
 *  Set NEXT_PUBLIC_PAYWALL=on (and redeploy) to switch payments back on. */
export const FREE_PILOT = process.env.NEXT_PUBLIC_PAYWALL !== "on";

export const PRICE_PKR = Number(process.env.NEXT_PUBLIC_PRICE_PKR ?? 2500);
export const FOLLOWER_DISCOUNT_PKR = Number(process.env.NEXT_PUBLIC_FOLLOWER_DISCOUNT_PKR ?? 1000);
export const INSTAGRAM_HANDLE = process.env.NEXT_PUBLIC_INSTAGRAM_HANDLE ?? "";

export const formatPKR = (n: number) => "Rs. " + n.toLocaleString("en-PK");

export interface ProfileInput {
  measurements: Measurements;
  skin: {
    depth: Depth;
    undertone: Undertone;
    hex: string;
    source: "camera" | "photo";
    vein?: string;
  };
  events: EventName[];
}

export interface CleanProfile extends ProfileInput {
  bodyKey: BodyKey;
  deep: boolean;
}

const UNDERTONES: Undertone[] = ["Warm", "Cool", "Neutral"];

/** Validates untrusted input from the browser. Throws an Error with a user-facing message. */
export function cleanProfile(raw: unknown): CleanProfile {
  const p = raw as Partial<ProfileInput> | null;
  if (!p || typeof p !== "object") throw new Error("Missing profile.");
  const m = p.measurements as Measurements | undefined;
  if (!m || (m.unit !== "in" && m.unit !== "cm")) throw new Error("Missing measurements.");
  const measurements: Measurements = {
    unit: m.unit,
    bust: Number(m.bust),
    waist: Number(m.waist),
    hips: Number(m.hips),
    height: Number(m.height),
    weight: m.weight ? Number(m.weight) : undefined,
    weightUnit: m.weightUnit === "lb" ? "lb" : "kg",
  };
  const errs = validateMeasurements(measurements);
  if (errs.length) throw new Error(errs[0]);

  const s = p.skin;
  if (!s || !DEPTHS.some((d) => d.name === s.depth) || !UNDERTONES.includes(s.undertone))
    throw new Error("Please complete the skin tone reading.");
  if (s.source !== "camera" && s.source !== "photo") throw new Error("Please take a photo or use the live scanner for your skin tone.");
  const hex = /^#[0-9A-Fa-f]{6}$/.test(s.hex) ? s.hex.toUpperCase() : "#D4A57E";
  const source = s.source;
  const vein = typeof s.vein === "string" ? s.vein.slice(0, 40) : undefined;

  const events = Array.isArray(p.events)
    ? (p.events.filter((e) => (EVENTS as readonly string[]).includes(e)) as EventName[])
    : [];

  return {
    measurements,
    skin: { depth: s.depth, undertone: s.undertone, hex, source, vein },
    events: Array.from(new Set(events)),
    bodyKey: classifyBody(measurements),
    deep: isDeep(s.depth),
  };
}
