import { BUSINESS } from "@/config/business";
import { getFullProductTitle } from "@/data/catalog";
import { calculateCartTotal, resolveCartItems } from "@/lib/cart";
import { formatAmount } from "@/lib/money";
import {
  formatIsoToDdMmYyyy,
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
