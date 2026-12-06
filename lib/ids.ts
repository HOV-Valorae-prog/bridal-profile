import "server-only";
import { randomBytes, timingSafeEqual, createHash } from "crypto";

const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
/** Short, human-friendly order id like BP-7K3M9Q (used as the payment reference). */
export function orderId() {
  const b = randomBytes(6);
  return "BP-" + Array.from(b, (x) => ALPHA[x % ALPHA.length]).join("");
}
/** Secret token that grants access to one order's report. */
export const secretToken = () => randomBytes(24).toString("base64url");

export function safeEqual(a: string, b: string) {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function isAdmin(req: Request) {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw || pw.length < 8) return false;
  const given = req.headers.get("x-admin-password") ?? "";
  return safeEqual(given, pw);
}
