// Public business details shown on the policy & contact pages.
import { INSTAGRAM_HANDLE } from "./profile";

export const BUSINESS_NAME = process.env.NEXT_PUBLIC_BUSINESS_NAME || "Your Bridal Profile";
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";
export const CONTACT_WHATSAPP = process.env.NEXT_PUBLIC_CONTACT_WHATSAPP || "";
export const HANDLE = INSTAGRAM_HANDLE.replace(/^@/, "");
export const POLICY_UPDATED = "7 December 2026";
export const waLink = (n: string) => `https://wa.me/${n.replace(/^0/, "92").replace(/\D/g, "")}`;
