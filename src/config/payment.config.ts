/**
 * Single source of truth for Sweet Grace payment accounts and order deposit policy.
 * Rendered ONLY inside the checkout deposit step and confirmation invoice
 * (never embedded in the initial HTML or intro overlay).
 */

export type BankAccountId = "popular" | "bhd" | "banreservas";

export type BankAccount = {
  readonly id: BankAccountId;
  readonly name: string;
  readonly accountNumber: string;
  readonly accountType: string;
  /** Neutral short monogram used when an official bank logo file is not bundled */
  readonly shortCode: string;
  readonly accentColor: string;
};

/** 50% initial deposit required to confirm the order; remaining 50% on delivery day. */
export const DEPOSIT_RATE = 0.5;

/**
 * Flat delivery surcharge in Dominican pesos (RD$), applied only when
 * the customer chooses Delivery. Pickup never includes this fee.
 */
export const DELIVERY_FEE = 300;

/**
 * Minimum advance notice in calendar days for scheduled deliveries/pickups.
 * TODO: Confirmar con el negocio la anticipación mínima real de pedidos (en días).
 */
export const MIN_LEAD_DAYS = 2;

/**
 * Legal account holder name displayed alongside bank accounts when set.
 * TODO: Definir el nombre exacto del titular de las cuentas; permanece oculto hasta configurarlo.
 */
export const ACCOUNT_HOLDER = "";

/** Exact Dominican ID associated with the savings accounts below. */
export const CEDULA = "00116600792";

export const BANK_ACCOUNTS: readonly BankAccount[] = [
  {
    id: "popular",
    name: "Banco Popular",
    accountNumber: "730144417",
    accountType: "Ahorros DOP",
    shortCode: "BP",
    accentColor: "#0055A5",
  },
  {
    id: "bhd",
    name: "Banco BHD",
    accountNumber: "06216020055",
    accountType: "Ahorros DOP",
    shortCode: "BHD",
    accentColor: "#1B8F4B",
  },
  {
    id: "banreservas",
    name: "Banreservas",
    accountNumber: "9606715002",
    accountType: "Ahorros DOP",
    shortCode: "BR",
    accentColor: "#003B71",
  },
] as const;

export function getBankAccountById(
  id: string | null | undefined
): BankAccount | undefined {
  return BANK_ACCOUNTS.find((account) => account.id === id);
}

export const PAYMENT_COPY = {
  policyShort: "50% de depósito al ordenar · 50% el día de la entrega",
  policyNotice:
    "Para confirmar tu encargo se requiere un depósito inicial del 50%. El saldo restante (50%) se completa el día de la entrega.",
  receiptInstruction: "Favor enviar comprobante al WhatsApp.",
  receiptInvoiceInstruction: "Favor enviar comprobante de pago por WhatsApp.",
  sendProofWhatsApp: "Envía el comprobante por WhatsApp",
  pickupLocationNotice:
    "Te enviaremos la ubicación del local por WhatsApp una vez confirmado tu pedido",
  pickupWhatsAppLine:
    "Retiro en local: favor enviarme la ubicación por este medio",
  whatsappAttachmentNote:
    "WhatsApp no permite adjuntar imágenes automáticamente desde este enlace. Adjunta la foto o captura de tu comprobante en el chat justo después de enviar el mensaje.",
  thanks: "¡Gracias por tu pedido!",
} as const;
