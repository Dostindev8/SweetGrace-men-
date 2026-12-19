import { BUSINESS } from "@/config/business";
import { DELIVERY_FEE, DEPOSIT_RATE } from "@/config/payment.config";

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
 * Splits a total in integer cents into deposit (DEPOSIT_RATE, rounded UP to the cent)
 * and remaining balance (total - deposit) so deposit + balance always equals total.
 */
export function calculateDepositSplitCents(totalCents: number): DepositSplitCents {
  const safeTotal = Number.isFinite(totalCents) ? Math.max(0, Math.round(totalCents)) : 0;
  const rate = Number.isFinite(DEPOSIT_RATE) ? Math.min(1, Math.max(0, DEPOSIT_RATE)) : 0.5;
  const depositCents = Math.ceil(safeTotal * rate);
  const balanceCents = safeTotal - depositCents;
  return { totalCents: safeTotal, depositCents, balanceCents };
}

export interface OrderTotalsCents extends DepositSplitCents {
  subtotalCents: number;
  deliveryFeeCents: number;
}

/**
 * Adds the configured delivery fee (in cents) when Delivery is selected.
 * Deposit is always calculated on the final TOTAL, including delivery.
 */
export function calculateOrderTotalsCents(
  subtotalCents: number,
  isDelivery: boolean
): OrderTotalsCents {
  const safeSubtotal = Number.isFinite(subtotalCents)
    ? Math.max(0, Math.round(subtotalCents))
    : 0;
  const deliveryFeeCents = isDelivery ? pesosToCents(DELIVERY_FEE) : 0;
  const split = calculateDepositSplitCents(safeSubtotal + deliveryFeeCents);
  return { subtotalCents: safeSubtotal, deliveryFeeCents, ...split };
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
