import "server-only";
import Stripe from "stripe";
import type { Tier } from "@/types/catalog";

/**
 * Payment configuration (blueprint §9, §14). Two methods:
 *  - Card: Stripe Checkout (STRIPE_SECRET_KEY + STRIPE_PRICE_STANDARD / STRIPE_PRICE_PREMIUM)
 *  - Bank transfer: manual transfer to the company account, verified by Finance in /admin/payments
 */

export const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;

export function stripePriceFor(tier: Tier) {
  if (tier === "standard") return process.env.STRIPE_PRICE_STANDARD;
  if (tier === "premium") return process.env.STRIPE_PRICE_PREMIUM;
  return undefined;
}

export interface BankDetails {
  accountName: string;
  bankName: string;
  accountNumber: string;
  branch: string;
  swift?: string;
}

export function getBankDetails(): BankDetails | null {
  const { BANK_ACCOUNT_NAME, BANK_NAME, BANK_ACCOUNT_NUMBER, BANK_BRANCH, BANK_SWIFT } = process.env;
  if (!BANK_ACCOUNT_NAME || !BANK_NAME || !BANK_ACCOUNT_NUMBER) return null;
  return {
    accountName: BANK_ACCOUNT_NAME,
    bankName: BANK_NAME,
    accountNumber: BANK_ACCOUNT_NUMBER,
    branch: BANK_BRANCH ?? "",
    swift: BANK_SWIFT,
  };
}

export const cardPaymentsEnabled = () => Boolean(stripe);
