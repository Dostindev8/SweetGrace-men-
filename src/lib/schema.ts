import { z } from "zod";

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

export function formatIsoToDdMmYyyy(isoDate: string): string {
  const parsed = parseIsoDateLocal(isoDate);
  if (!parsed) return isoDate;
  const day = String(parsed.getDate()).padStart(2, "0");
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const year = parsed.getFullYear();
  return `${day}/${month}/${year}`;
}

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
