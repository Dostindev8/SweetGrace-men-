"use client";

import { useState } from "react";
import { Check, Copy, AlertTriangle } from "lucide-react";
import { BUSINESS } from "@/config/business";
import {
  createOrderFormSchema,
  getTodayIsoLocal,
  type OrderFormData,
} from "@/lib/schema";
import {
  buildOrderMessage,
  buildWhatsAppUrl,
  WHATSAPP_MAX_MESSAGE_LENGTH,
} from "@/lib/whatsapp";
import { useCartStore } from "@/store/cart";
import { InstagramIcon, WhatsAppIcon } from "@/components/BrandIcons";

type FormErrors = Partial<Record<keyof OrderFormData, string>>;

export function OrderForm() {
  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);
  const showToast = useCartStore((s) => s.showToast);

  const [name, setName] = useState("");
  const [deliveryType, setDeliveryType] = useState<"Recoger" | "Delivery">(
    "Recoger"
  );
  const [address, setAddress] = useState("");
  const [desiredDate, setDesiredDate] = useState(() => getTodayIsoLocal());
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});

  const [lastWhatsAppUrl, setLastWhatsAppUrl] = useState<string | null>(null);
  const [isTooLong, setIsTooLong] = useState(false);
  const [copied, setCopied] = useState(false);
  const [askClearAfterSend, setAskClearAfterSend] = useState(false);

  const validateAndBuild = (): { message: string; url: string } | null => {
    const schema = createOrderFormSchema();
    const parsed = schema.safeParse({
      name,
      deliveryType,
      address,
      desiredDate,
      notes,
    });

    if (!parsed.success) {
      const nextErrors: FormErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof OrderFormData | undefined;
        if (field && !nextErrors[field]) {
          nextErrors[field] = issue.message;
        }
      }
      setErrors(nextErrors);
      return null;
    }

    setErrors({});
    const message = buildOrderMessage(items, parsed.data);
    const url = buildWhatsAppUrl(message);
    setIsTooLong(message.length > WHATSAPP_MAX_MESSAGE_LENGTH);
    setLastWhatsAppUrl(url);
    return { message, url };
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const result = validateAndBuild();
    if (!result) return;

    window.open(result.url, "_blank", "noopener,noreferrer");
    setAskClearAfterSend(true);
  };

  const handleCopyOrder = async () => {
    const result = validateAndBuild();
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.message);
      setCopied(true);
      showToast("Pedido copiado al portapapeles");
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      showToast("No se pudo copiar automáticamente");
    }
  };

  const handleInstagramDm = async () => {
    const result = validateAndBuild();
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.message);
      showToast("Pedido copiado. Pega tu pedido en el chat de Instagram.");
    } catch {
      showToast("Abre el chat de Instagram y pega tu pedido.");
    }
    window.open(BUSINESS.instagramDm, "_blank", "noopener,noreferrer");
  };

  const todayIso = getTodayIsoLocal();

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4"
      aria-label="Datos para enviar el pedido"
    >
      <div>
        <label
          htmlFor="order-name"
          className="block text-xs font-extrabold text-[var(--tinta)]"
        >
          Nombre completo <span className="text-[var(--rosa-texto)]">*</span>
        </label>
        <input
          id="order-name"
          name="name"
          type="text"
          maxLength={100}
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "order-name-error" : undefined}
          placeholder="Ej: María López"
          className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--rosa)]/35 bg-white px-3.5 py-2 text-sm text-[var(--tinta)] placeholder:text-[var(--tinta)]/45"
        />
        {errors.name && (
          <p
            id="order-name-error"
            role="alert"
            className="mt-1 text-xs font-bold text-[#B5264E]"
          >
            {errors.name}
          </p>
        )}
      </div>

      <fieldset>
        <legend className="block text-xs font-extrabold text-[var(--tinta)]">
          Tipo de entrega <span className="text-[var(--rosa-texto)]">*</span>
        </legend>
        <div className="mt-1.5 grid grid-cols-2 gap-2">
          {(["Recoger", "Delivery"] as const).map((option) => (
            <label
              key={option}
              className={`flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-bold transition ${
                deliveryType === option
                  ? "border-[var(--rosa-cta)] bg-[var(--rosa-suave)] text-[var(--rosa-texto)]"
                  : "border-[var(--tinta)]/20 bg-white text-[var(--tinta)]"
              }`}
            >
              <input
                type="radio"
                name="deliveryType"
                value={option}
                checked={deliveryType === option}
                onChange={() => setDeliveryType(option)}
                className="accent-[var(--rosa-cta)]"
              />
              <span>{option}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {deliveryType === "Delivery" && (
        <div>
          <label
            htmlFor="order-address"
            className="block text-xs font-extrabold text-[var(--tinta)]"
          >
            Dirección o sector <span className="text-[var(--rosa-texto)]">*</span>
          </label>
          <input
            id="order-address"
            name="address"
            type="text"
            maxLength={200}
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            aria-invalid={Boolean(errors.address)}
            aria-describedby={errors.address ? "order-address-error" : undefined}
            placeholder="Calle, número, sector o referencia"
            className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--rosa)]/35 bg-white px-3.5 py-2 text-sm text-[var(--tinta)] placeholder:text-[var(--tinta)]/45"
          />
          {errors.address && (
            <p
              id="order-address-error"
              role="alert"
              className="mt-1 text-xs font-bold text-[#B5264E]"
            >
              {errors.address}
            </p>
          )}
        </div>
      )}

      <div>
        <label
          htmlFor="order-date"
          className="block text-xs font-extrabold text-[var(--tinta)]"
        >
          Fecha deseada <span className="text-[var(--rosa-texto)]">*</span>
        </label>
        <input
          id="order-date"
          name="desiredDate"
          type="date"
          min={todayIso}
          required
          value={desiredDate}
          onChange={(e) => setDesiredDate(e.target.value)}
          aria-invalid={Boolean(errors.desiredDate)}
          aria-describedby={errors.desiredDate ? "order-date-error" : undefined}
          className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--rosa)]/35 bg-white px-3.5 py-2 text-sm text-[var(--tinta)]"
        />
        {errors.desiredDate && (
          <p
            id="order-date-error"
            role="alert"
            className="mt-1 text-xs font-bold text-[#B5264E]"
          >
            {errors.desiredDate}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="order-notes"
          className="block text-xs font-extrabold text-[var(--tinta)]"
        >
          Notas adicionales (opcional)
        </label>
        <textarea
          id="order-notes"
          name="notes"
          rows={2}
          maxLength={300}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          aria-invalid={Boolean(errors.notes)}
          aria-describedby={errors.notes ? "order-notes-error" : undefined}
          placeholder="Ej: dedicatoria, horario aproximado..."
          className="mt-1 w-full rounded-xl border border-[var(--rosa)]/35 bg-white px-3.5 py-2 text-sm text-[var(--tinta)] placeholder:text-[var(--tinta)]/45"
        />
        {errors.notes && (
          <p
            id="order-notes-error"
            role="alert"
            className="mt-1 text-xs font-bold text-[#B5264E]"
          >
            {errors.notes}
          </p>
        )}
      </div>

      {isTooLong && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs font-semibold text-amber-950"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Tu pedido es muy extenso para algunos navegadores. Si WhatsApp corta
            el mensaje, usa el botón <strong>Copiar pedido</strong> y pégalo en el
            chat.
          </span>
        </div>
      )}

      <div className="space-y-2 pt-1">
        <button
          type="submit"
          data-testid="submit-whatsapp-order"
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[var(--whatsapp-cta)] px-5 py-3 text-sm font-extrabold text-white shadow-md transition hover:brightness-95"
        >
          <WhatsAppIcon className="h-5 w-5" />
          Enviar pedido por WhatsApp
        </button>

        {lastWhatsAppUrl && (
          <a
            href={lastWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="generated-whatsapp-link"
            className="block text-center text-xs font-bold text-[var(--whatsapp-cta)] underline"
          >
            ¿No se abrió WhatsApp? Toca aquí para abrir el enlace directo
          </a>
        )}

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={handleCopyOrder}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[var(--rosa)]/40 bg-white px-4 py-2 text-xs font-bold text-[var(--tinta)] transition hover:bg-[var(--rosa-suave)]"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-[var(--whatsapp-cta)]" aria-hidden="true" />
                Pedido copiado
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 text-[var(--rosa-texto)]" aria-hidden="true" />
                Copiar pedido
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleInstagramDm}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[var(--rosa)]/40 bg-white px-4 py-2 text-xs font-bold text-[var(--tinta)] transition hover:bg-[var(--rosa-suave)]"
          >
            <InstagramIcon className="h-4 w-4 text-[var(--rosa-texto)]" />
            Escribir por Instagram
          </button>
        </div>
      </div>

      {askClearAfterSend && (
        <div
          role="status"
          className="rounded-xl border border-[var(--menta-fuerte)]/35 bg-[var(--menta)]/25 p-3 text-xs text-[var(--tinta)]"
        >
          <p className="font-bold">Pedido enviado, ¿vaciar carrito?</p>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={() => {
                clearCart();
                setAskClearAfterSend(false);
                showToast("Carrito vaciado");
              }}
              className="inline-flex min-h-[38px] items-center justify-center rounded-full bg-[var(--rosa-cta)] px-3.5 py-1.5 text-xs font-bold text-white"
            >
              Sí, vaciar
            </button>
            <button
              type="button"
              onClick={() => setAskClearAfterSend(false)}
              className="inline-flex min-h-[38px] items-center justify-center rounded-full border border-[var(--tinta)]/20 bg-white px-3.5 py-1.5 text-xs font-bold text-[var(--tinta)]"
            >
              Mantener carrito
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
