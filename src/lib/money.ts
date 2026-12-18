import { BUSINESS } from "@/config/business";

const ES_DO_FORMATTER = new Intl.NumberFormat("es-DO", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Converts a peso amount (integer or decimal) into exact integer cents.
 */
export function pesosToCents(amount: number): number {
  if (!Number.isFinite(amount)) return 0;
  return Math.round(amount * 100);
}

export interface DepositSplitCents {
  totalCents: number;
  depositCents: number;
  balanceCents: number;
}

/**
 * Splits a total in integer cents into 50% deposit (rounded UP to the cent)
 * and remaining balance (total - deposit) so deposit + balance always equals total.
 */
export function calculateDepositSplitCents(totalCents: number): DepositSplitCents {
  const safeTotal = Number.isFinite(totalCents) ? Math.max(0, Math.round(totalCents)) : 0;
  const depositCents = Math.ceil(safeTotal / 2);
  const balanceCents = safeTotal - depositCents;
  return { totalCents: safeTotal, depositCents, balanceCents };
}

/**
 * Formats integer cents in Dominican Pesos as "RD$ 1,234.00" (Intl.NumberFormat 'es-DO').
 */
export function formatCents(cents: number): string {
  const safe = Number.isFinite(cents) ? Math.round(cents) : 0;
  const formatted = ES_DO_FORMATTER.format(Math.abs(safe) / 100);
  return safe < 0 ? `-${BUSINESS.currency} ${formatted}` : `${BUSINESS.currency} ${formatted}`;
}

/**
 * Formats an amount in Dominican Pesos as "RD$ 1,234.00" (Intl.NumberFormat 'es-DO').
 */
export function formatMoney(amount: number): string {
  return formatCents(pesosToCents(amount));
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
