"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  CreditCard,
  Download,
  Heart,
  Share2,
  ShieldCheck,
  Star,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/BrandIcons";
import {
  ACCOUNT_HOLDER,
  BANK_ACCOUNTS,
  CEDULA,
  MIN_LEAD_DAYS,
  PAYMENT_COPY,
  getBankAccountById,
  type BankAccount,
  type BankAccountId,
} from "@/config/payment.config";
import { SITE } from "@/data/site";
import {
  copyToClipboard,
  formatDominicanPhoneDisplay,
  generateOrderNumber,
  normalizeDominicanPhone,
} from "@/lib/checkout";
import { calculateDepositSplitCents, formatCents } from "@/lib/money";
import {
  createCheckoutStep1Schema,
  formatIsoToDdMmYyyy,
  getMinDeliveryDateIso,
  type CheckoutStep1Data,
} from "@/lib/schema";
import {
  buildCheckoutOrderMessage,
  buildWhatsAppUrl,
  toCheckoutOrderLines,
  type CheckoutOrderLine,
} from "@/lib/whatsapp";
import { useCartStore } from "@/store/cart";

export type CheckoutStep = 1 | 2 | 3 | 4;

const STEP_LABELS: Record<CheckoutStep, string> = {
  1: "Datos",
  2: "Resumen",
  3: "Pago",
  4: "Factura",
};

function BankMonogram({ bank }: { bank: BankAccount }) {
  return (
    <span
      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xs font-black tracking-tight text-white shadow-sm"
      style={{ backgroundColor: bank.accentColor }}
      aria-hidden="true"
    >
      {bank.shortCode}
    </span>
  );
}

/**
 * Isolated bank payment selection panel — exported so unit tests can verify
 * exact parity between rendered UI and src/config/payment.config.ts.
 */
export function BankPaymentCards({
  selectedBankId,
  onSelectBank,
  copiedKey,
  onCopy,
}: {
  selectedBankId: BankAccountId | null;
  onSelectBank: (id: BankAccountId) => void;
  copiedKey: string | null;
  onCopy: (key: string, value: string) => void;
}) {
  return (
    <div className="space-y-3" data-testid="bank-payment-section">
      {/* Header styled after official Sweet Grace accounts card */}
      <div className="rounded-2xl bg-[var(--menta-suave)] px-4 py-3 text-center">
        <p className="text-xs font-extrabold text-[var(--teal-oscuro)]">
          Al realizar tu pedido,
        </p>
        <p className="mt-1 inline-block rounded-full bg-[var(--rosa-cta)] px-3.5 py-1 text-xs font-extrabold text-white">
          realiza tu depósito a la cuenta
        </p>
        <p className="mt-1 text-xs font-extrabold text-[var(--teal-oscuro)]">
          del banco de tu preferencia:
        </p>
      </div>

      {/* Bank radio cards */}
      <div role="radiogroup" aria-label="Selecciona el banco para depósito" className="space-y-2.5">
        {BANK_ACCOUNTS.map((bank) => {
          const isSelected = selectedBankId === bank.id;
          return (
            <div
              key={bank.id}
              data-testid={`bank-card-${bank.id}`}
              className={`rounded-2xl border-2 bg-white p-3 transition ${
                isSelected
                  ? "border-[var(--rosa-fuerte)] shadow-[0_6px_18px_rgba(214,62,111,0.18)]"
                  : "border-[var(--rosa)]/30 hover:border-[var(--rosa)]/70"
              }`}
            >
              <button
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onSelectBank(bank.id)}
                className="flex min-h-[48px] w-full items-center gap-3 text-left"
              >
                <BankMonogram bank={bank} />
                <div className="min-w-0 flex-1 border-l border-[var(--rosa)]/25 pl-3">
                  <p className="text-sm font-extrabold text-[var(--teal-oscuro)]">
                    {bank.name}
                  </p>
                  <p className="font-mono text-base font-black tracking-wide text-[var(--teal-oscuro)]">
                    {bank.accountNumber}
                  </p>
                  <p className="text-xs font-bold text-[var(--rosa-texto)]">
                    {bank.accountType}
                  </p>
                </div>
                <Heart
                  className={`h-5 w-5 shrink-0 transition ${
                    isSelected
                      ? "fill-[var(--rosa-fuerte)] text-[var(--rosa-fuerte)] scale-110"
                      : "fill-[var(--rosa-suave)] text-[var(--rosa)]"
                  }`}
                  aria-hidden="true"
                />
              </button>

              {isSelected && (
                <div className="mt-2.5 flex items-center justify-end border-t border-[var(--rosa)]/15 pt-2">
                  <button
                    type="button"
                    onClick={() => onCopy(bank.id, bank.accountNumber)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[var(--rosa-suave-bg)] px-3.5 py-1.5 text-xs font-extrabold text-[var(--rosa-texto)] ring-1 ring-[var(--rosa)]/35 transition hover:bg-[var(--rosa-suave)] active:scale-[0.97]"
                  >
                    {copiedKey === bank.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[var(--menta-fuerte)]" aria-hidden="true" />
                        <span>¡Copiado!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copiar número</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Cédula pill */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--rosa)]/30 bg-[var(--rosa-suave-bg)] px-4 py-2.5">
        <div className="flex items-center gap-2 text-sm">
          <CreditCard className="h-4 w-4 text-[var(--rosa-texto)]" aria-hidden="true" />
          <span className="font-bold text-[var(--teal-oscuro)]">Cédula:</span>
          <span className="font-mono font-black text-[var(--rosa-texto)]" data-testid="payment-cedula">
            {CEDULA}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onCopy("cedula", CEDULA)}
          className="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-bold text-[var(--rosa-texto)] ring-1 ring-[var(--rosa)]/25 transition hover:bg-[var(--rosa-suave)]/40"
        >
          {copiedKey === "cedula" ? (
            <>
              <Check className="h-3.5 w-3.5 text-[var(--menta-fuerte)]" aria-hidden="true" />
              <span>¡Copiado!</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copiar</span>
            </>
          )}
        </button>
      </div>

      {/* Account holder: strictly hidden until configured in payment.config.ts */}
      {ACCOUNT_HOLDER && (
        <p className="text-center text-xs font-bold text-[var(--tinta)]/80">
          Titular: <span className="text-[var(--teal-oscuro)]">{ACCOUNT_HOLDER}</span>
        </p>
      )}

      <p className="flex items-center justify-center gap-1.5 text-center text-xs font-bold text-[var(--teal-oscuro)]">
        <WhatsAppIcon className="h-4 w-4 text-[var(--whatsapp-cta)]" />
        <span>{PAYMENT_COPY.receiptInstruction}</span>
      </p>
      <p className="rounded-full bg-[var(--menta-suave)] py-1.5 text-center font-script text-xl font-bold text-[var(--teal-oscuro)]">
        {PAYMENT_COPY.thanks}
      </p>
    </div>
  );
}

type CheckoutStepperProps = {
  onBackToCart: () => void;
  onOrderCompleted: () => void;
  onOpenReview: () => void;
};

type Step1Errors = Partial<Record<keyof CheckoutStep1Data, string>>;

interface ConfirmedOrder {
  orderNumber: string;
  issuedAtLabel: string;
  customer: CheckoutStep1Data;
  lines: CheckoutOrderLine[];
  bank: BankAccount;
}

export function CheckoutStepper({
  onBackToCart,
  onOrderCompleted,
  onOpenReview,
}: CheckoutStepperProps) {
  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);
  const showToast = useCartStore((s) => s.showToast);

  const minDateIso = useMemo(() => getMinDeliveryDateIso(MIN_LEAD_DAYS), []);
  const liveLines = useMemo(() => toCheckoutOrderLines(items), [items]);
  const liveTotalCents = useMemo(
    () => liveLines.reduce((acc, l) => acc + l.lineTotalCents, 0),
    [liveLines]
  );
  const liveSplit = useMemo(() => calculateDepositSplitCents(liveTotalCents), [liveTotalCents]);

  const [step, setStep] = useState<CheckoutStep>(1);
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scrollParent = topRef.current?.closest(".overflow-y-auto");
    if (scrollParent) {
      scrollParent.scrollTop = 0;
    }
  }, [step]);
  const [form, setForm] = useState<CheckoutStep1Data>({
    fullName: "",
    phone: "",
    email: "",
    deliveryDate: minDateIso,
    deliveryTime: "3:00 PM",
    deliveryMethod: "Retiro",
    address: "",
    notes: "",
  });
  const [errors, setErrors] = useState<Step1Errors>({});
  const [selectedBankId, setSelectedBankId] = useState<BankAccountId | null>("popular");
  const [bankError, setBankError] = useState<string>("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [confirmed, setConfirmed] = useState<ConfirmedOrder | null>(null);
  const [sentToWhatsApp, setSentToWhatsApp] = useState(false);

  const handleCopy = async (key: string, value: string) => {
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopiedKey(key);
      showToast("¡Copiado al portapapeles!");
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2000);
    } else {
      showToast("No se pudo copiar automáticamente.");
    }
  };

  const handleStep1Next = (e: React.FormEvent) => {
    e.preventDefault();
    const schema = createCheckoutStep1Schema(MIN_LEAD_DAYS);
    const result = schema.safeParse(form);
    if (!result.success) {
      const nextErrors: Step1Errors = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0] as keyof CheckoutStep1Data | undefined;
        if (field && !nextErrors[field]) {
          nextErrors[field] = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }
    const normalizedPhone = normalizeDominicanPhone(result.data.phone);
    setForm({
      ...result.data,
      phone: normalizedPhone ?? result.data.phone,
    });
    setErrors({});
    setStep(2);
  };

  const handleConfirmAndGenerate = () => {
    if (isGenerating) return;
    const bank = selectedBankId ? getBankAccountById(selectedBankId) : undefined;
    if (!bank) {
      setBankError("Selecciona un banco para continuar.");
      return;
    }
    if (liveLines.length === 0) {
      onBackToCart();
      return;
    }
    setBankError("");
    setIsGenerating(true);
    try {
      const now = new Date();
      const orderNumber = generateOrderNumber(now);
      const issuedAtLabel = new Intl.DateTimeFormat("es-DO", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(now);

      setConfirmed({
        orderNumber,
        issuedAtLabel,
        customer: form,
        lines: liveLines,
        bank,
      });
      setSentToWhatsApp(false);
      setStep(4);
    } catch {
      setBankError("Ocurrió un error al generar tu factura. Intenta de nuevo.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadInvoice = async () => {
    if (!confirmed || isDownloading) return;
    setIsDownloading(true);
    try {
      const { downloadInvoice } = await import("@/lib/invoice");
      await downloadInvoice(confirmed);
      showToast("Factura descargada.");
    } catch {
      showToast("No se pudo descargar la factura.");
    } finally {
      setIsDownloading(false);
    }
  };

  const handleShareInvoice = async () => {
    if (!confirmed || isDownloading) return;
    setIsDownloading(true);
    try {
      const { shareInvoice } = await import("@/lib/invoice");
      await shareInvoice(confirmed);
    } catch {
      showToast("No se pudo compartir la factura.");
    } finally {
      setIsDownloading(false);
    }
  };

  const canShare =
    typeof navigator !== "undefined" && typeof navigator.share === "function";

  const confirmedSplit = confirmed
    ? calculateDepositSplitCents(
        confirmed.lines.reduce((acc, l) => acc + l.lineTotalCents, 0)
      )
    : null;

  const whatsappUrl = confirmed
    ? buildWhatsAppUrl(buildCheckoutOrderMessage(confirmed))
    : "";

  return (
    <div ref={topRef} className="space-y-4" data-testid="checkout-stepper">
      {/* Accessible stepper indicator */}
      <nav aria-label="Pasos del pedido">
        <ol className="grid grid-cols-4 gap-1.5">
          {([1, 2, 3, 4] as CheckoutStep[]).map((num) => {
            const isCurrent = step === num;
            const isDone = step > num;
            return (
              <li
                key={num}
                aria-current={isCurrent ? "step" : undefined}
                className={`flex flex-col items-center rounded-xl px-1 py-2 text-center text-[11px] font-extrabold transition ${
                  isCurrent
                    ? "bg-[var(--rosa-cta)] text-white shadow-sm"
                    : isDone
                      ? "bg-[var(--menta-suave)] text-[var(--menta-fuerte)]"
                      : "bg-white text-[var(--tinta)]/55 ring-1 ring-[var(--rosa)]/15"
                }`}
              >
                <span className="text-xs">{isDone ? "✓" : num}</span>
                <span className="truncate">{STEP_LABELS[num]}</span>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* STEP 1 · Customer Data */}
      {step === 1 && (
        <form onSubmit={handleStep1Next} noValidate className="space-y-3.5" data-testid="checkout-step-1">
          <h3 className="text-base font-extrabold text-[var(--teal-oscuro)]">
            1. Datos del cliente y entrega
          </h3>

          <div>
            <label htmlFor="co-fullname" className="mb-1 block text-xs font-bold text-[var(--tinta)]">
              Nombre completo *
            </label>
            <input
              id="co-fullname"
              type="text"
              autoComplete="name"
              maxLength={100}
              value={form.fullName}
              onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
              placeholder="Ej. María Rodríguez"
              aria-invalid={Boolean(errors.fullName)}
              className="min-h-[44px] w-full rounded-xl border border-[var(--rosa)]/30 bg-white px-3.5 text-sm text-[var(--tinta)]"
            />
            {errors.fullName && (
              <p role="alert" className="mt-1 text-xs font-bold text-[var(--rosa-texto)]">
                {errors.fullName}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="co-phone" className="mb-1 block text-xs font-bold text-[var(--tinta)]">
              Teléfono / WhatsApp (RD) *
            </label>
            <input
              id="co-phone"
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              maxLength={24}
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              placeholder="(809) 555-1234"
              aria-invalid={Boolean(errors.phone)}
              className="min-h-[44px] w-full rounded-xl border border-[var(--rosa)]/30 bg-white px-3.5 text-sm text-[var(--tinta)]"
            />
            {errors.phone && (
              <p role="alert" className="mt-1 text-xs font-bold text-[var(--rosa-texto)]">
                {errors.phone}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="co-email" className="mb-1 block text-xs font-bold text-[var(--tinta)]">
              Correo electrónico (opcional)
            </label>
            <input
              id="co-email"
              type="email"
              autoComplete="email"
              maxLength={120}
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              placeholder="correo@ejemplo.com"
              aria-invalid={Boolean(errors.email)}
              className="min-h-[44px] w-full rounded-xl border border-[var(--rosa)]/30 bg-white px-3.5 text-sm text-[var(--tinta)]"
            />
            {errors.email && (
              <p role="alert" className="mt-1 text-xs font-bold text-[var(--rosa-texto)]">
                {errors.email}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="co-date" className="mb-1 block text-xs font-bold text-[var(--tinta)]">
                Fecha de entrega *
              </label>
              <input
                id="co-date"
                type="date"
                min={minDateIso}
                value={form.deliveryDate}
                onChange={(e) => setForm((f) => ({ ...f, deliveryDate: e.target.value }))}
                aria-invalid={Boolean(errors.deliveryDate)}
                className="min-h-[44px] w-full rounded-xl border border-[var(--rosa)]/30 bg-white px-3 text-sm text-[var(--tinta)]"
              />
              {errors.deliveryDate && (
                <p role="alert" className="mt-1 text-xs font-bold text-[var(--rosa-texto)]">
                  {errors.deliveryDate}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="co-time" className="mb-1 block text-xs font-bold text-[var(--tinta)]">
                Hora aproximada *
              </label>
              <input
                id="co-time"
                type="text"
                maxLength={40}
                value={form.deliveryTime}
                onChange={(e) => setForm((f) => ({ ...f, deliveryTime: e.target.value }))}
                placeholder="Ej. 3:00 PM"
                aria-invalid={Boolean(errors.deliveryTime)}
                className="min-h-[44px] w-full rounded-xl border border-[var(--rosa)]/30 bg-white px-3 text-sm text-[var(--tinta)]"
              />
              {errors.deliveryTime && (
                <p role="alert" className="mt-1 text-xs font-bold text-[var(--rosa-texto)]">
                  {errors.deliveryTime}
                </p>
              )}
            </div>
          </div>

          <p className="text-[11px] font-semibold text-[var(--tinta)]/65">
            Anticipación mínima: {MIN_LEAD_DAYS} días (desde {formatIsoToDdMmYyyy(minDateIso)}).
          </p>

          <fieldset>
            <legend className="mb-1.5 text-xs font-bold text-[var(--tinta)]">
              Método de entrega *
            </legend>
            <div className="grid grid-cols-2 gap-2">
              {(["Retiro", "Delivery"] as const).map((method) => {
                const active = form.deliveryMethod === method;
                return (
                  <label
                    key={method}
                    className={`flex min-h-[44px] cursor-pointer items-center justify-center rounded-xl border-2 px-3 py-2 text-sm font-bold transition ${
                      active
                        ? "border-[var(--rosa-fuerte)] bg-[var(--rosa-suave-bg)] text-[var(--rosa-texto)]"
                        : "border-[var(--rosa)]/25 bg-white text-[var(--tinta)]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="deliveryMethod"
                      value={method}
                      checked={active}
                      onChange={() => setForm((f) => ({ ...f, deliveryMethod: method }))}
                      className="sr-only"
                    />
                    {method === "Retiro" ? "Retiro en local" : "Delivery"}
                  </label>
                );
              })}
            </div>
          </fieldset>

          {form.deliveryMethod === "Delivery" && (
            <div>
              <label htmlFor="co-address" className="mb-1 block text-xs font-bold text-[var(--tinta)]">
                Dirección de entrega *
              </label>
              <input
                id="co-address"
                type="text"
                autoComplete="street-address"
                maxLength={200}
                value={form.address}
                onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                placeholder="Calle, número, edificio y sector"
                aria-invalid={Boolean(errors.address)}
                className="min-h-[44px] w-full rounded-xl border border-[var(--rosa)]/30 bg-white px-3.5 text-sm text-[var(--tinta)]"
              />
              {errors.address && (
                <p role="alert" className="mt-1 text-xs font-bold text-[var(--rosa-texto)]">
                  {errors.address}
                </p>
              )}
            </div>
          )}

          <div>
            <label htmlFor="co-notes" className="mb-1 block text-xs font-bold text-[var(--tinta)]">
              Notas o dedicatoria (opcional)
            </label>
            <textarea
              id="co-notes"
              rows={2}
              maxLength={300}
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              placeholder="Ej. Mensaje en la caja, alergias o referencia"
              className="w-full rounded-xl border border-[var(--rosa)]/30 bg-white px-3.5 py-2 text-sm text-[var(--tinta)]"
            />
          </div>

          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={onBackToCart}
              className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-full border border-[var(--rosa)]/30 bg-white px-4 py-2 text-sm font-bold text-[var(--tinta)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Carrito
            </button>
            <button
              type="submit"
              data-testid="checkout-next-2"
              className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--rosa-cta)] px-5 py-2 text-sm font-extrabold text-white shadow-md transition hover:bg-[var(--rosa-fuerte)]"
            >
              Continuar al resumen
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </form>
      )}

      {/* STEP 2 · Summary & 50% Policy */}
      {step === 2 && (
        <div className="space-y-4" data-testid="checkout-step-2">
          <h3 className="text-base font-extrabold text-[var(--teal-oscuro)]">
            2. Resumen y política de depósito
          </h3>

          <div className="rounded-2xl border border-[var(--rosa)]/20 bg-white p-3.5 text-xs">
            <p className="font-extrabold text-[var(--teal-oscuro)]">{form.fullName}</p>
            <p className="text-[var(--tinta)]/75">{formatDominicanPhoneDisplay(form.phone)}</p>
            <p className="mt-1 text-[var(--tinta)]/80">
              {formatIsoToDdMmYyyy(form.deliveryDate)} · {form.deliveryTime} · {form.deliveryMethod}
            </p>
            {form.deliveryMethod === "Delivery" && form.address && (
              <p className="text-[var(--tinta)]/75">{form.address}</p>
            )}
          </div>

          <ul className="space-y-2 rounded-2xl border border-[var(--rosa)]/20 bg-white p-3.5 text-sm">
            {liveLines.map((line, i) => (
              <li
                key={`${line.title}-${line.variantLabel}-${i}`}
                className="flex items-start justify-between gap-2 border-b border-[var(--rosa)]/10 pb-2 last:border-b-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="font-bold text-[var(--tinta)]">
                    {line.quantity} × {line.title}
                  </p>
                  <p className="text-xs text-[var(--tinta)]/65">
                    {line.variantLabel} · {formatCents(line.unitPriceCents)} c/u
                  </p>
                </div>
                <span className="shrink-0 font-extrabold text-[var(--teal-oscuro)]">
                  {formatCents(line.lineTotalCents)}
                </span>
              </li>
            ))}
          </ul>

          <div
            className="space-y-1.5 rounded-2xl border-2 border-[var(--rosa)]/30 bg-white p-4 text-sm"
            aria-live="polite"
          >
            <div className="flex justify-between text-[var(--tinta)]/80">
              <span>Subtotal</span>
              <span className="font-bold">{formatCents(liveSplit.totalCents)}</span>
            </div>
            <div className="flex justify-between text-base font-extrabold text-[var(--rosa-texto)]">
              <span>Depósito inicial (50%)</span>
              <span data-testid="summary-deposit">{formatCents(liveSplit.depositCents)}</span>
            </div>
            <div className="flex justify-between font-bold text-[var(--teal-oscuro)]">
              <span>Saldo a completar el día de la entrega (50%)</span>
              <span data-testid="summary-balance">{formatCents(liveSplit.balanceCents)}</span>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-2xl bg-[var(--menta-suave)] p-3.5 text-xs font-semibold text-[var(--teal-oscuro)]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--menta-fuerte)]" aria-hidden="true" />
            <p>
              <strong>Política de encargo:</strong> {PAYMENT_COPY.policyShort} El monto no
              incluye costo de delivery si aplica.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-full border border-[var(--rosa)]/30 bg-white px-4 py-2 text-sm font-bold text-[var(--tinta)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Atrás
            </button>
            <button
              type="button"
              data-testid="checkout-next-3"
              onClick={() => setStep(3)}
              className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--rosa-cta)] px-5 py-2 text-sm font-extrabold text-white shadow-md transition hover:bg-[var(--rosa-fuerte)]"
            >
              Elegir banco ({formatCents(liveSplit.depositCents)})
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3 · Deposit Payment (bank accounts rendered ONLY here & Step 4) */}
      {step === 3 && (
        <div className="space-y-4" data-testid="checkout-step-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-extrabold text-[var(--teal-oscuro)]">
              3. Pago por depósito (50%)
            </h3>
            <span className="rounded-full bg-[var(--rosa-suave)] px-3 py-1 text-xs font-extrabold text-[var(--rosa-texto)]">
              {formatCents(liveSplit.depositCents)}
            </span>
          </div>

          <BankPaymentCards
            selectedBankId={selectedBankId}
            onSelectBank={(id) => {
              setSelectedBankId(id);
              setBankError("");
            }}
            copiedKey={copiedKey}
            onCopy={handleCopy}
          />

          {bankError && (
            <p role="alert" className="text-center text-xs font-bold text-[var(--rosa-texto)]">
              {bankError}
            </p>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-full border border-[var(--rosa)]/30 bg-white px-4 py-2 text-sm font-bold text-[var(--tinta)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Atrás
            </button>
            <button
              type="button"
              disabled={isGenerating}
              data-testid="checkout-generate-invoice"
              onClick={handleConfirmAndGenerate}
              className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--rosa-cta)] px-5 py-2 text-sm font-extrabold text-white shadow-md transition hover:bg-[var(--rosa-fuerte)] disabled:opacity-60"
            >
              {isGenerating ? "Generando factura…" : "Generar factura"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 4 · Invoice & Confirmation */}
      {step === 4 && confirmed && confirmedSplit && (
        <div className="space-y-4" data-testid="checkout-step-4">
          <div className="rounded-2xl border-2 border-[var(--rosa)]/35 bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2 border-b border-[var(--rosa)]/20 pb-3">
              <div>
                <p className="text-base font-extrabold text-[var(--teal-oscuro)]">{SITE.name}</p>
                <p className="text-[11px] font-semibold text-[var(--tinta)]/65">
                  Comprobante de pedido
                </p>
              </div>
              <div className="text-right">
                <p
                  data-testid="invoice-order-number"
                  className="font-mono text-xs font-black text-[var(--rosa-texto)]"
                >
                  {confirmed.orderNumber}
                </p>
                <p className="text-[11px] text-[var(--tinta)]/60">{confirmed.issuedAtLabel}</p>
              </div>
            </div>

            <div className="mt-3 space-y-0.5 text-xs text-[var(--tinta)]">
              <p>
                <strong>Cliente:</strong> {confirmed.customer.fullName}
              </p>
              <p>
                <strong>Teléfono:</strong> {formatDominicanPhoneDisplay(confirmed.customer.phone)}
              </p>
              {confirmed.customer.email && (
                <p>
                  <strong>Correo:</strong> {confirmed.customer.email}
                </p>
              )}
              <p>
                <strong>Entrega:</strong> {formatIsoToDdMmYyyy(confirmed.customer.deliveryDate)} ·{" "}
                {confirmed.customer.deliveryTime} ({confirmed.customer.deliveryMethod})
              </p>
              {confirmed.customer.deliveryMethod === "Delivery" && confirmed.customer.address && (
                <p>
                  <strong>Dirección:</strong> {confirmed.customer.address}
                </p>
              )}
              {confirmed.customer.notes && (
                <p>
                  <strong>Notas:</strong> {confirmed.customer.notes}
                </p>
              )}
            </div>

            <ul className="mt-3 space-y-1.5 border-y border-[var(--rosa)]/20 py-2.5 text-xs">
              {confirmed.lines.map((line, idx) => (
                <li key={`${line.title}-${idx}`} className="flex justify-between gap-2">
                  <span>
                    {line.quantity} × {line.title} ({line.variantLabel})
                  </span>
                  <span className="shrink-0 font-bold">{formatCents(line.lineTotalCents)}</span>
                </li>
              ))}
            </ul>

            <div className="mt-3 space-y-1 text-xs">
              <div className="flex justify-between text-[var(--tinta)]/80">
                <span>Subtotal</span>
                <span className="font-bold">{formatCents(confirmedSplit.totalCents)}</span>
              </div>
              <div className="flex items-baseline justify-between gap-2 text-xs font-black text-[var(--rosa-texto)] sm:text-sm">
                <span>DEPÓSITO 50% a pagar ahora</span>
                <span className="shrink-0">{formatCents(confirmedSplit.depositCents)}</span>
              </div>
              <div className="flex justify-between font-bold text-[var(--teal-oscuro)]">
                <span>SALDO 50% al entregar</span>
                <span>{formatCents(confirmedSplit.balanceCents)}</span>
              </div>
            </div>

            <div className="mt-3 rounded-xl bg-[var(--menta-suave)] p-3 text-xs text-[var(--teal-oscuro)]">
              <p className="font-extrabold">Banco elegido para depósito:</p>
              <p className="mt-0.5 font-bold">
                {confirmed.bank.name} ·{" "}
                <span className="font-mono">{confirmed.bank.accountNumber}</span> (
                {confirmed.bank.accountType})
              </p>
              <p>
                Cédula: <span className="font-mono font-bold">{CEDULA}</span>
              </p>
              {ACCOUNT_HOLDER && <p>Titular: {ACCOUNT_HOLDER}</p>}
            </div>

            <p className="mt-3 text-center text-xs font-extrabold text-[var(--rosa-texto)]">
              Favor enviar comprobante de pago por WhatsApp.
            </p>
          </div>

          <p className="rounded-xl bg-[var(--rosa-suave-bg)] px-3 py-2 text-[11px] font-semibold text-[var(--tinta)]/80">
            Nota: WhatsApp no permite adjuntar imágenes automáticamente desde el enlace.
            Justo después de enviar el mensaje, adjunta la foto de tu comprobante en el chat.
          </p>

          {/* Primary WhatsApp CTA */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="whatsapp-order-link"
            onClick={() => setSentToWhatsApp(true)}
            className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[var(--whatsapp-cta)] px-5 py-3 text-sm font-extrabold text-white shadow-md transition hover:brightness-95"
          >
            <WhatsAppIcon className="h-5 w-5" />
            <span>Enviar pedido por WhatsApp</span>
          </a>

          {/* Download & Share */}
          <div className="flex gap-2">
            <button
              type="button"
              disabled={isDownloading}
              onClick={handleDownloadInvoice}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full border border-[var(--rosa)]/35 bg-white px-4 py-2 text-xs font-extrabold text-[var(--teal-oscuro)] transition hover:bg-[var(--rosa-suave-bg)] disabled:opacity-60"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {isDownloading ? "Preparando…" : "Descargar factura"}
            </button>
            {canShare && (
              <button
                type="button"
                disabled={isDownloading}
                onClick={handleShareInvoice}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[var(--rosa)]/35 bg-white px-4 py-2 text-xs font-extrabold text-[var(--teal-oscuro)] transition hover:bg-[var(--rosa-suave-bg)] disabled:opacity-60"
              >
                <Share2 className="h-4 w-4" aria-hidden="true" />
                Compartir
              </button>
            )}
          </div>

          {/* Clear cart ONLY after clicking Send to WhatsApp */}
          {sentToWhatsApp && (
            <div className="rounded-2xl border border-[var(--menta-fuerte)]/30 bg-[var(--menta-suave)] p-3 text-center">
              <p className="text-xs font-bold text-[var(--teal-oscuro)]">
                ¿Ya enviaste tu pedido por WhatsApp?
              </p>
              <button
                type="button"
                onClick={() => {
                  clearCart();
                  showToast("¡Gracias por tu pedido! Carrito vaciado.");
                  onOrderCompleted();
                }}
                className="mt-2 inline-flex min-h-[40px] items-center justify-center rounded-full bg-[var(--menta-fuerte)] px-4 py-1.5 text-xs font-extrabold text-white"
              >
                Sí, vaciar carrito y finalizar
              </button>
            </div>
          )}

          {/* Back to edit + Review */}
          <div className="flex flex-col gap-2 pt-1">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full border border-[var(--rosa)]/25 bg-white px-4 py-2 text-xs font-bold text-[var(--tinta)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Volver a editar
            </button>
            <button
              type="button"
              onClick={onOpenReview}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full bg-[var(--rosa-suave)]/70 px-4 py-2 text-xs font-extrabold text-[var(--rosa-texto)] transition hover:bg-[var(--rosa-suave)]"
            >
              <Star className="h-4 w-4 fill-amber-400 text-amber-500" aria-hidden="true" />
              Califica nuestro servicio
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
