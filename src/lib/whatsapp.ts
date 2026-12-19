import { BUSINESS } from "@/config/business";
import { CEDULA, PAYMENT_COPY, type BankAccount } from "@/config/payment.config";
import { getFullProductTitle } from "@/data/catalog";
import { getStoreMapsUrl } from "@/data/site";
import { calculateCartTotal, resolveCartItems } from "@/lib/cart";
import {
  formatDominicanPhoneDisplay,
  sanitizeText,
} from "@/lib/checkout";
import {
  calculateOrderTotalsCents,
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
 * Builds the formatted WhatsApp message for the 4-step checkout.
 * Structure: pedido, cliente, productos, subtotal/delivery/total/depósito, banco, cierre.
 */
export function buildCheckoutOrderMessage(input: CheckoutOrderMessageInput): string {
  const subtotalCents = input.lines.reduce((acc, line) => acc + line.lineTotalCents, 0);
  const isDelivery = input.customer.deliveryMethod === "Delivery";
  const totals = calculateOrderTotalsCents(subtotalCents, isDelivery);

  const customerName = sanitizeText(input.customer.fullName, 100);
  const phoneDisplay = formatDominicanPhoneDisplay(input.customer.phone);
  const email = sanitizeText(input.customer.email ?? "", 120);
  const address = sanitizeText(input.customer.address ?? "", 200);
  const reference = sanitizeText(input.customer.reference ?? "", 160);
  const notes = sanitizeText(input.customer.notes ?? "", 300);
  const deliveryTime = sanitizeText(input.customer.deliveryTime, 40);
  const methodLabel = isDelivery ? "Delivery" : "Retiro";

  const headerLines = [
    "Pedido Sweet Grace",
    `Pedido: ${input.orderNumber}`,
    "",
    `Cliente: ${customerName}`,
    `Teléfono: ${phoneDisplay}`,
  ];
  if (email) {
    headerLines.push(`Correo: ${email}`);
  }
  headerLines.push(
    `Fecha y hora: ${formatIsoToDdMmYyyy(input.customer.deliveryDate)} · ${deliveryTime}`,
    `Método: ${methodLabel}`
  );
  if (isDelivery && address) {
    headerLines.push(`Dirección: ${address}`);
    if (reference) {
      headerLines.push(`Referencia: ${reference}`);
    }
  }
  if (!isDelivery) {
    headerLines.push(PAYMENT_COPY.pickupWhatsAppLine);
    headerLines.push(`Mapa del local: ${getStoreMapsUrl()}`);
  }
  headerLines.push("", "Productos:");

  const footerLines = [
    "",
    `Subtotal: ${formatCents(totals.subtotalCents)}`,
  ];
  if (isDelivery) {
    footerLines.push(`Cargo de delivery: ${formatCents(totals.deliveryFeeCents)}`);
  }
  footerLines.push(
    `TOTAL: ${formatCents(totals.totalCents)}`,
    `Depósito 50%: ${formatCents(totals.depositCents)}`,
    `Resto contra entrega: ${formatCents(totals.balanceCents)}`,
    "",
    `Banco elegido: ${input.bank.name}`,
    `Cuenta (${input.bank.accountType}): ${input.bank.accountNumber}`,
    `Cédula: ${CEDULA}`
  );
  if (notes) {
    footerLines.push(`Notas: ${notes}`);
  }
  footerLines.push("", "Adjunto comprobante a continuación.");

  const itemLines = input.lines.map(
    (line) =>
      `${line.quantity} x ${sanitizeText(line.title, 80)} (${sanitizeText(line.variantLabel, 40)}) = ${formatCents(line.lineTotalCents)}`
  );

  let full = [...headerLines, ...itemLines, ...footerLines].join("\n");
  if (full.length > WHATSAPP_MAX_MESSAGE_LENGTH) {
    const compact = input.lines.map(
      (line) =>
        `${line.quantity} x ${sanitizeText(line.title, 40)} = ${formatCents(line.lineTotalCents)}`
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
