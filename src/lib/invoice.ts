/**
 * Lightweight client-side invoice generator (Canvas PNG with .txt fallback)
 * plus Web Share API helper. Imported dynamically only when the user clicks Download/Share.
 */
import { ACCOUNT_HOLDER, CEDULA, PAYMENT_COPY, type BankAccount } from "@/config/payment.config";
import { SITE } from "@/data/site";
import { formatDominicanPhoneDisplay, sanitizeText } from "@/lib/checkout";
import { calculateOrderTotalsCents, formatCents } from "@/lib/money";
import { formatIsoToDdMmYyyy, type CheckoutStep1Data } from "@/lib/schema";
import type { CheckoutOrderLine } from "@/lib/whatsapp";

export interface InvoicePayload {
  orderNumber: string;
  issuedAtLabel: string;
  customer: CheckoutStep1Data;
  lines: readonly CheckoutOrderLine[];
  bank: BankAccount;
}

export function buildInvoicePlainText(payload: InvoicePayload): string {
  const subtotalCents = payload.lines.reduce((acc, l) => acc + l.lineTotalCents, 0);
  const isDelivery = payload.customer.deliveryMethod === "Delivery";
  const totals = calculateOrderTotalsCents(subtotalCents, isDelivery);
  const out = [
    `${SITE.businessName}`,
    SITE.tagline,
    SITE.addressShort,
    `Tel: ${SITE.whatsappDisplay} | ${SITE.instagramHandle}`,
    "========================================",
    `FACTURA / COMPROBANTE DE PEDIDO`,
    `Pedido: ${payload.orderNumber}`,
    `Emitido: ${payload.issuedAtLabel}`,
    "----------------------------------------",
    `Cliente: ${sanitizeText(payload.customer.fullName, 100)}`,
    `Teléfono: ${formatDominicanPhoneDisplay(payload.customer.phone)}`,
  ];
  if (payload.customer.email?.trim()) {
    out.push(`Correo: ${sanitizeText(payload.customer.email, 120)}`);
  }
  out.push(
    `Entrega: ${formatIsoToDdMmYyyy(payload.customer.deliveryDate)} (${sanitizeText(payload.customer.deliveryTime, 40)})`,
    `Método: ${payload.customer.deliveryMethod}`
  );
  if (isDelivery && payload.customer.address?.trim()) {
    out.push(`Dirección: ${sanitizeText(payload.customer.address, 200)}`);
    if (payload.customer.reference?.trim()) {
      out.push(`Referencia: ${sanitizeText(payload.customer.reference, 160)}`);
    }
  }
  if (!isDelivery) {
    out.push(PAYMENT_COPY.pickupWhatsAppLine);
  }
  out.push("----------------------------------------", "DETALLE:");
  payload.lines.forEach((line) => {
    out.push(
      `${line.quantity} x ${sanitizeText(line.title, 80)} (${sanitizeText(line.variantLabel, 40)})`
    );
    out.push(
      `   Unit: ${formatCents(line.unitPriceCents)} | Total: ${formatCents(line.lineTotalCents)}`
    );
  });
  out.push(
    "----------------------------------------",
    `Subtotal:               ${formatCents(totals.subtotalCents)}`,
    ...(isDelivery
      ? [`Cargo de delivery:      ${formatCents(totals.deliveryFeeCents)}`]
      : []),
    `TOTAL:                  ${formatCents(totals.totalCents)}`,
    `DEPÓSITO 50% (ahora):   ${formatCents(totals.depositCents)}`,
    `SALDO 50% (al entregar):${formatCents(totals.balanceCents)}`,
    "----------------------------------------",
    `PAGO POR DEPÓSITO:`,
    `Banco: ${payload.bank.name}`,
    `Cuenta: ${payload.bank.accountNumber} (${payload.bank.accountType})`,
    `Cédula: ${CEDULA}`
  );
  if (ACCOUNT_HOLDER) {
    out.push(`Titular: ${ACCOUNT_HOLDER}`);
  }
  if (payload.customer.notes?.trim()) {
    out.push(`Notas: ${sanitizeText(payload.customer.notes, 300)}`);
  }
  out.push(
    "========================================",
    PAYMENT_COPY.receiptInstruction,
    PAYMENT_COPY.thanks
  );
  return out.join("\n");
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [""];
}

export async function generateInvoiceBlob(
  payload: InvoicePayload
): Promise<{ blob: Blob; filename: string; mimeType: string }> {
  const subtotalCents = payload.lines.reduce((acc, l) => acc + l.lineTotalCents, 0);
  const isDelivery = payload.customer.deliveryMethod === "Delivery";
  const split = calculateOrderTotalsCents(subtotalCents, isDelivery);

  try {
    const width = 760;
    const pad = 48;
    const contentWidth = width - pad * 2;
    const estimatedHeight =
      740 + payload.lines.length * 54 + (payload.customer.notes ? 56 : 0) + (isDelivery ? 40 : 0);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = Math.max(820, estimatedHeight);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D unavailable");

    // Background
    ctx.fillStyle = "#FFF8FB";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Top pink ribbon
    ctx.fillStyle = "#D63E6F";
    ctx.fillRect(0, 0, width, 16);

    // Header
    let y = 64;
    ctx.fillStyle = "#16323B";
    ctx.font = "bold 30px sans-serif";
    ctx.fillText(SITE.name, pad, y);

    ctx.fillStyle = "#B42352";
    ctx.font = "bold 18px sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(payload.orderNumber, width - pad, y);
    ctx.textAlign = "left";

    y += 26;
    ctx.fillStyle = "#4A5A63";
    ctx.font = "14px sans-serif";
    ctx.fillText(SITE.tagline, pad, y);
    ctx.textAlign = "right";
    ctx.fillText(`Emitido: ${payload.issuedAtLabel}`, width - pad, y);
    ctx.textAlign = "left";

    y += 20;
    ctx.fillText(`${SITE.addressShort} · ${SITE.whatsappDisplay}`, pad, y);

    y += 26;
    ctx.strokeStyle = "#FDD2DF";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pad, y);
    ctx.lineTo(width - pad, y);
    ctx.stroke();

    // Customer block
    y += 30;
    ctx.fillStyle = "#16323B";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText("DATOS DEL CLIENTE", pad, y);

    y += 24;
    ctx.font = "15px sans-serif";
    ctx.fillStyle = "#1A2B34";
    const customerRows = [
      `Cliente: ${sanitizeText(payload.customer.fullName, 100)}`,
      `Teléfono: ${formatDominicanPhoneDisplay(payload.customer.phone)}`,
      payload.customer.email?.trim()
        ? `Correo: ${sanitizeText(payload.customer.email, 120)}`
        : null,
      `Entrega: ${formatIsoToDdMmYyyy(payload.customer.deliveryDate)} · ${sanitizeText(payload.customer.deliveryTime, 40)}`,
      `Método: ${payload.customer.deliveryMethod}`,
      isDelivery && payload.customer.address?.trim()
        ? `Dirección: ${sanitizeText(payload.customer.address, 200)}`
        : null,
      isDelivery && payload.customer.reference?.trim()
        ? `Referencia: ${sanitizeText(payload.customer.reference, 160)}`
        : null,
      !isDelivery ? PAYMENT_COPY.pickupLocationNotice : null,
    ].filter(Boolean) as string[];

    for (const row of customerRows) {
      for (const wrapped of wrapText(ctx, row, contentWidth)) {
        ctx.fillText(wrapped, pad, y);
        y += 22;
      }
    }

    // Items header
    y += 14;
    ctx.fillStyle = "#FDE4EC";
    ctx.fillRect(pad, y - 18, contentWidth, 32);
    ctx.fillStyle = "#16323B";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText("PRODUCTO", pad + 12, y + 3);
    ctx.textAlign = "right";
    ctx.fillText("CANT.", width - pad - 210, y + 3);
    ctx.fillText("UNIT.", width - pad - 110, y + 3);
    ctx.fillText("TOTAL", width - pad - 12, y + 3);
    ctx.textAlign = "left";

    y += 34;
    ctx.font = "14px sans-serif";
    for (const line of payload.lines) {
      ctx.fillStyle = "#1A2B34";
      const label = `${sanitizeText(line.title, 48)} (${sanitizeText(line.variantLabel, 24)})`;
      ctx.fillText(label, pad + 8, y);
      ctx.textAlign = "right";
      ctx.fillText(String(line.quantity), width - pad - 210, y);
      ctx.fillText(formatCents(line.unitPriceCents), width - pad - 110, y);
      ctx.font = "bold 14px sans-serif";
      ctx.fillText(formatCents(line.lineTotalCents), width - pad - 12, y);
      ctx.font = "14px sans-serif";
      ctx.textAlign = "left";
      y += 28;
      ctx.strokeStyle = "#F3E4EA";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad, y - 10);
      ctx.lineTo(width - pad, y - 10);
      ctx.stroke();
    }

    // Totals box
    y += 18;
    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = "#EA769D";
    ctx.lineWidth = 1.5;
    const totalsBoxHeight = isDelivery ? 168 : 140;
    ctx.fillRect(pad, y, contentWidth, totalsBoxHeight);
    ctx.strokeRect(pad, y, contentWidth, totalsBoxHeight);

    y += 28;
    ctx.fillStyle = "#4A5A63";
    ctx.font = "15px sans-serif";
    ctx.fillText("Subtotal", pad + 18, y);
    ctx.textAlign = "right";
    ctx.fillText(formatCents(split.subtotalCents), width - pad - 18, y);
    ctx.textAlign = "left";

    if (isDelivery) {
      y += 26;
      ctx.fillStyle = "#4A5A63";
      ctx.font = "15px sans-serif";
      ctx.fillText("Cargo de delivery", pad + 18, y);
      ctx.textAlign = "right";
      ctx.fillText(formatCents(split.deliveryFeeCents), width - pad - 18, y);
      ctx.textAlign = "left";
    }

    y += 26;
    ctx.fillStyle = "#16323B";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText("TOTAL", pad + 18, y);
    ctx.textAlign = "right";
    ctx.fillText(formatCents(split.totalCents), width - pad - 18, y);
    ctx.textAlign = "left";

    y += 30;
    ctx.fillStyle = "#B42352";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText("DEPÓSITO 50% (a pagar ahora)", pad + 18, y);
    ctx.textAlign = "right";
    ctx.fillText(formatCents(split.depositCents), width - pad - 18, y);
    ctx.textAlign = "left";

    y += 26;
    ctx.fillStyle = "#16323B";
    ctx.font = "bold 15px sans-serif";
    ctx.fillText("SALDO 50% (al entregar)", pad + 18, y);
    ctx.textAlign = "right";
    ctx.fillText(formatCents(split.balanceCents), width - pad - 18, y);
    ctx.textAlign = "left";

    // Bank info
    y += 48;
    ctx.fillStyle = "#E6F8EF";
    ctx.fillRect(pad, y, contentWidth, ACCOUNT_HOLDER ? 116 : 94);
    y += 28;
    ctx.fillStyle = "#16323B";
    ctx.font = "bold 15px sans-serif";
    ctx.fillText("DATOS PARA DEPÓSITO", pad + 18, y);
    y += 24;
    ctx.font = "15px sans-serif";
    ctx.fillText(
      `${payload.bank.name} · ${payload.bank.accountNumber} (${payload.bank.accountType})`,
      pad + 18,
      y
    );
    y += 22;
    ctx.fillText(`Cédula: ${CEDULA}`, pad + 18, y);
    if (ACCOUNT_HOLDER) {
      y += 22;
      ctx.fillText(`Titular: ${ACCOUNT_HOLDER}`, pad + 18, y);
    }

    if (payload.customer.notes?.trim()) {
      y += 38;
      ctx.fillStyle = "#4A5A63";
      ctx.font = "italic 14px sans-serif";
      for (const wrapped of wrapText(ctx, `Notas: ${sanitizeText(payload.customer.notes, 300)}`, contentWidth)) {
        ctx.fillText(wrapped, pad, y);
        y += 20;
      }
    }

    // Footer
    y += 36;
    ctx.fillStyle = "#B42352";
    ctx.font = "bold 15px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(PAYMENT_COPY.receiptInstruction, width / 2, y);
    y += 24;
    ctx.fillStyle = "#16323B";
    ctx.font = "bold 17px sans-serif";
    ctx.fillText(PAYMENT_COPY.thanks, width / 2, y);
    ctx.textAlign = "left";

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("toBlob returned null"))),
        "image/png"
      );
    });
    return {
      blob,
      filename: `Factura-${payload.orderNumber}.png`,
      mimeType: "image/png",
    };
  } catch {
    const txt = buildInvoicePlainText(payload);
    return {
      blob: new Blob([txt], { type: "text/plain;charset=utf-8" }),
      filename: `Factura-${payload.orderNumber}.txt`,
      mimeType: "text/plain",
    };
  }
}

export async function downloadInvoice(payload: InvoicePayload): Promise<void> {
  const { blob, filename } = await generateInvoiceBlob(payload);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function shareInvoice(payload: InvoicePayload): Promise<boolean> {
  const { blob, filename, mimeType } = await generateInvoiceBlob(payload);
  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    try {
      const file = new File([blob], filename, { type: mimeType });
      if (typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `Factura ${payload.orderNumber} — ${SITE.name}`,
          text: `Pedido ${payload.orderNumber} — ${SITE.name}`,
          files: [file],
        });
        return true;
      }
    } catch {
      // Fall back to download if share is cancelled or unsupported
    }
  }
  await downloadInvoice(payload);
  return false;
}
