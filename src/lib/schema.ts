import { z } from "zod";
import { MIN_LEAD_DAYS } from "@/config/payment.config";
import { normalizeDominicanPhone } from "@/lib/checkout";

export const MIN_QUANTITY = 1;
export const MAX_QUANTITY = 99;

export const persistedCartItemSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().min(1),
  quantity: z.number().int().min(MIN_QUANTITY).max(MAX_QUANTITY),
});

export const persistedCartSchema = z.object({
  version: z.literal(1),
  items: z.array(persistedCartItemSchema),
});

export type PersistedCartItem = z.infer<typeof persistedCartItemSchema>;
export type PersistedCart = z.infer<typeof persistedCartSchema>;

/**
 * Parses a date string in ISO format (YYYY-MM-DD) into a local Date at midnight,
 * returning null if invalid.
 */
export function parseIsoDateLocal(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

export function getTodayIsoLocal(referenceDate: Date = new Date()): string {
  const year = referenceDate.getFullYear();
  const month = String(referenceDate.getMonth() + 1).padStart(2, "0");
  const day = String(referenceDate.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Returns the earliest allowed delivery date ISO string (today + leadDays).
 */
export function getMinDeliveryDateIso(
  leadDays: number = MIN_LEAD_DAYS,
  referenceDate: Date = new Date()
): string {
  const safeLead = Number.isFinite(leadDays) ? Math.max(0, Math.trunc(leadDays)) : MIN_LEAD_DAYS;
  const minDate = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate() + safeLead
  );
  return getTodayIsoLocal(minDate);
}

export function formatIsoToDdMmYyyy(isoDate: string): string {
  const parsed = parseIsoDateLocal(isoDate);
  if (!parsed) return isoDate;
  const day = String(parsed.getDate()).padStart(2, "0");
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const year = parsed.getFullYear();
  return `${day}/${month}/${year}`;
}

/**
 * Legacy single-step order schema (kept for backward compatibility).
 */
export function createOrderFormSchema(referenceDate: Date = new Date()) {
  const todayStart = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );

  return z
    .object({
      name: z
        .string()
        .trim()
        .min(1, "Ingresa tu nombre.")
        .max(100, "El nombre no puede superar los 100 caracteres."),
      deliveryType: z.enum(["Recoger", "Delivery"], {
        error: "Selecciona el tipo de entrega.",
      }),
      address: z
        .string()
        .trim()
        .max(200, "La dirección no puede superar los 200 caracteres.")
        .optional()
        .default(""),
      desiredDate: z
        .string()
        .trim()
        .min(1, "Selecciona la fecha deseada.")
        .refine((val) => parseIsoDateLocal(val) !== null, {
          message: "Ingresa una fecha válida.",
        })
        .refine(
          (val) => {
            const parsed = parseIsoDateLocal(val);
            return parsed !== null && parsed.getTime() >= todayStart.getTime();
          },
          {
            message: "La fecha deseada no puede ser anterior a hoy.",
          }
        ),
      notes: z
        .string()
        .trim()
        .max(300, "Las notas no pueden superar los 300 caracteres.")
        .optional()
        .default(""),
    })
    .superRefine((data, ctx) => {
      if (data.deliveryType === "Delivery" && data.address.trim().length === 0) {
        ctx.addIssue({
          code: "custom",
          path: ["address"],
          message: "Ingresa tu dirección o sector para Delivery.",
        });
      }
    });
}

export type OrderFormData = z.infer<ReturnType<typeof createOrderFormSchema>>;

/**
 * Step 1 schema for the 4-step checkout flow.
 */
export function createCheckoutStep1Schema(
  leadDays: number = MIN_LEAD_DAYS,
  referenceDate: Date = new Date()
) {
  const minIso = getMinDeliveryDateIso(leadDays, referenceDate);
  const minDate = parseIsoDateLocal(minIso)!;
  const minFormatted = formatIsoToDdMmYyyy(minIso);

  return z
    .object({
      fullName: z
        .string()
        .trim()
        .min(2, "Ingresa tu nombre completo.")
        .max(100, "El nombre no puede superar los 100 caracteres."),
      phone: z
        .string()
        .trim()
        .min(1, "Ingresa tu teléfono.")
        .refine((val) => normalizeDominicanPhone(val) !== null, {
          message: "Ingresa un número dominicano válido (809, 829 o 849).",
        }),
      email: z
        .string()
        .trim()
        .max(120, "El correo no puede superar los 120 caracteres.")
        .refine((val) => val === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
          message: "Ingresa un correo electrónico válido.",
        })
        .optional()
        .default(""),
      deliveryDate: z
        .string()
        .trim()
        .min(1, "Selecciona la fecha de entrega.")
        .refine((val) => parseIsoDateLocal(val) !== null, {
          message: "Ingresa una fecha válida.",
        })
        .refine(
          (val) => {
            const parsed = parseIsoDateLocal(val);
            return parsed !== null && parsed.getTime() >= minDate.getTime();
          },
          {
            message: `Los pedidos requieren al menos ${leadDays} días de anticipación (desde ${minFormatted}).`,
          }
        ),
      deliveryTime: z
        .string()
        .trim()
        .min(1, "Indica la hora aproximada de entrega.")
        .max(40, "Hora demasiado larga."),
      deliveryMethod: z.enum(["Retiro", "Delivery"], {
        error: "Selecciona retiro o delivery.",
      }),
      address: z
        .string()
        .trim()
        .max(200, "La dirección no puede superar los 200 caracteres.")
        .optional()
        .default(""),
      reference: z
        .string()
        .trim()
        .max(160, "La referencia no puede superar los 160 caracteres.")
        .optional()
        .default(""),
      notes: z
        .string()
        .trim()
        .max(300, "Las notas no pueden superar los 300 caracteres.")
        .optional()
        .default(""),
    })
    .superRefine((data, ctx) => {
      if (data.deliveryMethod === "Delivery" && data.address.trim().length < 5) {
        ctx.addIssue({
          code: "custom",
          path: ["address"],
          message: "Ingresa tu dirección completa para Delivery.",
        });
      }
    });
}

export type CheckoutStep1Data = z.infer<ReturnType<typeof createCheckoutStep1Schema>>;
