/**
 * Checkout helpers: Dominican phone normalization, order number generation,
 * input sanitization, and clipboard copy with graceful fallback.
 */

const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F-\u009F]/g;

/**
 * Strips control characters, collapses repeated whitespace, and caps length.
 */
export function sanitizeText(value: string, maxLength = 300): string {
  return value
    .replace(CONTROL_CHARS_RE, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

/**
 * Normalizes a Dominican Republic phone number (809, 829, or 849).
 * Accepts optional leading +, country code 1, spaces, hyphens, dots, or parens.
 * Returns 11-digit E.164 digits without '+' (e.g. "18297557737"), or null if invalid.
 */
export function normalizeDominicanPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  let national = "";
  if (digits.length === 10) {
    national = digits;
  } else if (digits.length === 11 && digits.startsWith("1")) {
    national = digits.slice(1);
  } else {
    return null;
  }
  const area = national.slice(0, 3);
  if (area !== "809" && area !== "829" && area !== "849") {
    return null;
  }
  return `1${national}`;
}

/**
 * Formats an 11-digit Dominican number (18095551234) as "(809) 555-1234".
 */
export function formatDominicanPhoneDisplay(raw: string): string {
  const normalized = normalizeDominicanPhone(raw);
  if (!normalized) return raw.trim();
  const n = normalized.slice(1);
  return `(${n.slice(0, 3)}) ${n.slice(3, 6)}-${n.slice(6)}`;
}

/**
 * Live input mask for Dominican phones: (809) 555-1234.
 * Accepts optional leading country code 1 without losing digits while typing.
 */
export function maskDominicanPhoneInput(raw: string): string {
  let digits = raw.replace(/\D/g, "");
  if (digits.startsWith("1") && digits.length > 10) {
    digits = digits.slice(1);
  }
  digits = digits.slice(0, 10);
  if (digits.length === 0) return "";
  if (digits.length < 3) return `(${digits}`;
  if (digits.length === 3) return `(${digits})`;
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

const ORDER_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/**
 * Generates a unique order number in format SG-YYYYMMDD-XXXX using crypto.getRandomValues.
 */
export function generateOrderNumber(referenceDate: Date = new Date()): string {
  const year = referenceDate.getFullYear();
  const month = String(referenceDate.getMonth() + 1).padStart(2, "0");
  const day = String(referenceDate.getDate()).padStart(2, "0");

  const bytes = new Uint8Array(4);
  if (typeof globalThis.crypto !== "undefined" && typeof globalThis.crypto.getRandomValues === "function") {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    throw new Error("Secure random generator (crypto.getRandomValues) is unavailable.");
  }

  let suffix = "";
  for (let i = 0; i < bytes.length; i += 1) {
    const byte = bytes[i] ?? 0;
    suffix += ORDER_ALPHABET[byte % ORDER_ALPHABET.length] ?? "A";
  }
  return `SG-${year}${month}${day}-${suffix}`;
}

/**
 * Copies text to clipboard using navigator.clipboard with a legacy textarea fallback.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy fallback
    }
  }
  if (typeof document === "undefined") return false;
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
