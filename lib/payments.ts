import "server-only";
import { FOLLOWER_DISCOUNT_PKR, PRICE_PKR } from "./profile";

/**
 * Payment modes:
 *  - "manual" (default): the buyer pays to your ABL account by RAAST /
 *    JazzCash / Easypaisa / bank transfer, enters the transaction ID, and you
 *    approve it from /admin. The report unlocks the moment you approve.
 *  - "gateway": reserved for ABL's online payment gateway. Once ABL gives you
 *    the merchant integration docs and keys, implement startGatewayPayment()
 *    and the /api/payments/callback route so payments unlock automatically.
 */
export const PAYMENT_MODE = (process.env.PAYMENT_MODE ?? "manual") as "manual" | "gateway";

export interface PayDetails {
  accountTitle: string;
  bankName: string;
  accountNumber: string;
  iban: string;
  raastId: string;
  instructions: string[];
}

export function payDetails(): PayDetails {
  const raast = process.env.PAY_RAAST_ID ?? "";
  const iban = process.env.PAY_IBAN ?? "";
  const target = [raast && "RAAST ID", iban && "IBAN"].filter(Boolean).join(" or ") || "account";
  return {
    accountTitle: process.env.PAY_ACCOUNT_TITLE ?? "",
    bankName: process.env.PAY_BANK_NAME ?? "Allied Bank Limited (ABL)",
    accountNumber: process.env.PAY_ACCOUNT_NUMBER ?? "",
    iban,
    raastId: raast,
    instructions: [
      "Open JazzCash, Easypaisa, or any banking app.",
      `Choose “Send money → ${raast ? "RAAST / " : ""}Bank account (IBAN)”.`,
      `Pay to the ${target} below — the amount must match exactly.`,
      "Copy the Transaction ID (TID) from the receipt and enter it below.",
    ],
  };
}

/** Discount codes for followers. Comma-separated list in FOLLOWER_CODES. */
export function priceFor(code: string | null | undefined): { amount: number; code: string | null } {
  const codes = (process.env.FOLLOWER_CODES ?? "")
    .split(",")
    .map((c) => c.trim().toUpperCase())
    .filter(Boolean);
  const c = (code ?? "").trim().toUpperCase();
  if (c && codes.includes(c)) return { amount: Math.max(0, PRICE_PKR - FOLLOWER_DISCOUNT_PKR), code: c };
  return { amount: PRICE_PKR, code: null };
}
