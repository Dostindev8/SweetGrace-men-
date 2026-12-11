import { BUSINESS } from "@/config/business";

/**
 * Formats an integer amount in Dominican Pesos as "RD$1,200" (no decimals, comma separator).
 */
export function formatMoney(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.trunc(amount) : 0;
  const formatted = Math.abs(safe).toLocaleString("en-US", {
    maximumFractionDigits: 0,
  });
  return safe < 0
    ? `-${BUSINESS.currency}${formatted}`
    : `${BUSINESS.currency}${formatted}`;
}

/**
 * Formats an integer amount without currency prefix: "1,200"
 */
export function formatAmount(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.trunc(amount) : 0;
  return safe.toLocaleString("en-US", { maximumFractionDigits: 0 });
}

/**
 * Parses a formatted money string like "RD$1,200" or "$1,200" into an integer, or null if invalid.
 */
export function parseMoney(raw: string): number | null {
  const cleaned = raw.replace(/RD\$|\$|,|\s/gi, "").trim();
  if (!/^-?\d+$/.test(cleaned)) {
    return null;
  }
  const value = Number.parseInt(cleaned, 10);
  return Number.isSafeInteger(value) ? value : null;
}
