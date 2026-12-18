import { BUSINESS } from "@/config/business";
import { CEDULA, type BankAccount } from "@/config/payment.config";
import { getFullProductTitle } from "@/data/catalog";
import { calculateCartTotal, resolveCartItems } from "@/lib/cart";
import {
  formatDominicanPhoneDisplay,
  sanitizeText,
} from "@/lib/checkout";
import {
  calculateDepositSplitCents,
  formatAmount,
  formatCents,
  pesosToCents,
} from "@/lib/money";
import {
  formatIsoToDdMmYyyy,
  type CheckoutStep1Data,
  type OrderFormData,
  type PersistedCartItem,
} from "@/lib/schema";

export const WHATSAPP_MAX_MESSAGE_LENGTH = 1800;

export function buildOrderMessage(
  cartItems: readonly PersistedCartItem[],
  formData: OrderFormData
): string {
  const resolved = resolveCartItems(cartItems);
  const total = calculateCartTotal(cartItems);

  const lines: string[] = [
    "🌸 *Nuevo pedido — Sweet Grace*",
    "",
    `👤 Cliente: ${formData.name.trim()}`,
    `📦 Entrega: ${formData.deliveryType}`,
  ];

  if (formData.deliveryType === "Delivery" && formData.address.trim()) {
    lines.push(`📍 Dirección: ${formData.address.trim()}`);
  }

  lines.push(`📅 Fecha deseada: ${formatIsoToDdMmYyyy(formData.desiredDate)}`);
  lines.push("");
  lines.push("🧁 *Pedido:*");

  resolved.forEach((item, index) => {
    const title = getFullProductTitle(item.product);
    lines.push(
      `${index + 1}. ${item.quantity} × ${title} (${item.variant.label}) — ${BUSINESS.currency}${formatAmount(item.lineTotal)}`
    );
  });

  lines.push("");
  lines.push(`💰 *Total: ${BUSINESS.currency}${formatAmount(total)}*`);

  if (formData.notes && formData.notes.trim().length > 0) {
    lines.push(`📝 Notas: ${formData.notes.trim()}`);
  }

  lines.push("");
  lines.push("Gracias 💗");

  return lines.join("\n");
}

export interface CheckoutOrderLine {
  quantity: number;
  title: string;
  variantLabel: string;
  unitPriceCents: number;
  lineTotalCents: number;
}

export interface CheckoutOrderMessageInput {
  orderNumber: string;
  customer: CheckoutStep1Data;
  lines: readonly CheckoutOrderLine[];
  bank: BankAccount;
}

/**
 * Builds the formatted WhatsApp message for the 4-step checkout with 50% deposit breakdown.
 * Keeps output within WHATSAPP_MAX_MESSAGE_LENGTH so wa.me URLs never truncate unexpectedly.
 */
export function buildCheckoutOrderMessage(input: CheckoutOrderMessageInput): string {
  const totalCents = input.lines.reduce((acc, line) => acc + line.lineTotalCents, 0);
  const split = calculateDepositSplitCents(totalCents);

  const customerName = sanitizeText(input.customer.fullName, 100);
  const phoneDisplay = formatDominicanPhoneDisplay(input.customer.phone);
  const email = sanitizeText(input.customer.email ?? "", 120);
  const address = sanitizeText(input.customer.address ?? "", 200);
  const notes = sanitizeText(input.customer.notes ?? "", 300);
  const deliveryTime = sanitizeText(input.customer.deliveryTime, 40);

  const headerLines = [
    "¡Hola Sweet Grace! 🌸 Quiero confirmar mi pedido:",
    "",
    `🧾 *Pedido:* ${input.orderNumber}`,
    `👤 *Cliente:* ${customerName}`,
    `📞 *Teléfono:* ${phoneDisplay}`,
  ];
  if (email) {
    headerLines.push(`✉️ *Correo:* ${email}`);
  }
  headerLines.push(
    `📅 *Entrega:* ${formatIsoToDdMmYyyy(input.customer.deliveryDate)} (${deliveryTime})`,
    `📦 *Método:* ${input.customer.deliveryMethod}`
  );
  if (input.customer.deliveryMethod === "Delivery" && address) {
    headerLines.push(`📍 *Dirección:* ${address}`);
  }
  headerLines.push("", "🧁 *Detalle del pedido:*");

  const footerLines = [
    "",
    `Subtotal: ${formatCents(split.totalCents)}`,
    `💗 *Depósito inicial (50%): ${formatCents(split.depositCents)}*`,
    `Saldo al entregar (50%): ${formatCents(split.balanceCents)}`,
    "",
    `🏦 *Banco elegido:* ${input.bank.name}`,
    `Cuenta (${input.bank.accountType}): ${input.bank.accountNumber}`,
    `Cédula: ${CEDULA}`,
  ];
  if (notes) {
    footerLines.push(`📝 *Notas:* ${notes}`);
  }
  footerLines.push("", "Adjunto mi comprobante de pago a continuación.");

  const itemLines = input.lines.map(
    (line, idx) =>
      `${idx + 1}. ${line.quantity} × ${sanitizeText(line.title, 80)} (${sanitizeText(line.variantLabel, 40)}) — ${formatCents(line.lineTotalCents)}`
  );

  let full = [...headerLines, ...itemLines, ...footerLines].join("\n");
  if (full.length > WHATSAPP_MAX_MESSAGE_LENGTH) {
    // Compact item lines if an unusually huge order exceeds the limit
    const compact = input.lines.map(
      (line, idx) =>
        `${idx + 1}. ${line.quantity}× ${sanitizeText(line.title, 40)} — ${formatCents(line.lineTotalCents)}`
    );
    full = [...headerLines, ...compact, ...footerLines].join("\n");
  }
  if (full.length > WHATSAPP_MAX_MESSAGE_LENGTH) {
    return `${full.slice(0, WHATSAPP_MAX_MESSAGE_LENGTH - 1)}…`;
  }
  return full;
}

export function buildReviewMessage(rating: number, comment: string): string {
  const safeRating = Math.min(5, Math.max(1, Math.round(rating)));
  const stars = "⭐".repeat(safeRating);
  const safeComment = sanitizeText(comment, 400);
  const lines = [
    "¡Hola Sweet Grace! 💗",
    `Quiero compartir mi calificación: ${stars} (${safeRating}/5)`,
  ];
  if (safeComment) {
    lines.push(`Comentario: ${safeComment}`);
  }
  return lines.join("\n");
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${BUSINESS.whatsappE164}?text=${encodeURIComponent(message)}`;
}

export function buildGenericInquiryUrl(): string {
  return buildWhatsAppUrl(
    "Hola Sweet Grace 💕 Me gustaría hacer un pedido, ¿me ayudan?"
  );
}

export function buildProductInquiryUrl(productName: string): string {
  return buildWhatsAppUrl(
    `Hola Sweet Grace, quiero información sobre ${productName}`
  );
}

export function toCheckoutOrderLines(
  cartItems: readonly PersistedCartItem[]
): CheckoutOrderLine[] {
  return resolveCartItems(cartItems).map((item) => ({
    quantity: item.quantity,
    title: getFullProductTitle(item.product),
    variantLabel: item.variant.label,
    unitPriceCents: pesosToCents(item.variant.price),
    lineTotalCents: pesosToCents(item.lineTotal),
  }));
}
