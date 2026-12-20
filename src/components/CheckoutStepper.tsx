"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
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
  maskDominicanPhoneInput,
  normalizeDominicanPhone,
} from "@/lib/checkout";
import { calculateOrderTotalsCents, formatCents } from "@/lib/money";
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

const FIELD_CLASS =
  "min-h-[44px] w-full rounded-xl border border-[var(--rosa)]/30 bg-white px-3.5 text-sm text-[var(--tinta)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--rosa-fuerte)]";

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
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[var(--rosa-suave-bg)] px-3.5 py-1.5 text-xs font-extrabold text-[var(--rosa-texto)] ring-1 ring-[var(--rosa)]/35 transition hover:bg-[var(--rosa-suave)] active:scale-[0.97]"
                  >
                    {copiedKey === bank.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[var(--menta-fuerte)]" aria-hidden="true" />
                        <span>¡Copiado!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copiar número de cuenta</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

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
          className="inline-flex min-h-[44px] items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-bold text-[var(--rosa-texto)] ring-1 ring-[var(--rosa)]/25 transition hover:bg-[var(--rosa-suave)]/40"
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

      {ACCOUNT_HOLDER && (
        <p className="text-center text-xs font-bold text-[var(--tinta)]/80">
          Titular: <span className="text-[var(--teal-oscuro)]">{ACCOUNT_HOLDER}</span>
        </p>
      )}

      <p className="flex items-center justify-center gap-1.5 text-center text-xs font-bold text-[var(--teal-oscuro)]">
        <WhatsAppIcon className="h-4 w-4 text-[var(--whatsapp-cta)]" />
        <span>{PAYMENT_COPY.sendProofWhatsApp}</span>
      </p>
      <p className="text-center text-xs font-semibold text-[var(--tinta)]/75">
        {PAYMENT_COPY.receiptInstruction}
      </p>
      <p className="rounded-full bg-[var(--menta-suave)] py-1.5 text-center font-script text-xl font-bold text-[var(--teal-oscuro)]">
        {PAYMENT_COPY.thanks}
      </p>
    </div>
  );
}

type CheckoutStepperProps = {
  onBackToCart: () => void;
  onContinueShopping: () => void;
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

function TotalsBreakdown({
  totals,
  testIdPrefix,
}: {
  totals: ReturnType<typeof calculateOrderTotalsCents>;
  testIdPrefix?: string;
}) {
  return (
    <div
      className="space-y-1.5 rounded-2xl border-2 border-[var(--rosa)]/30 bg-white p-4 text-sm"
      aria-live="polite"
    >
      <div className="flex justify-between text-[var(--tinta)]/80">
        <span>Subtotal</span>
        <span className="font-bold">{formatCents(totals.subtotalCents)}</span>
      </div>
      {totals.deliveryFeeCents > 0 && (
        <div className="flex justify-between text-[var(--tinta)]/80">
          <span>Cargo de delivery</span>
          <span className="font-bold" data-testid={testIdPrefix ? `${testIdPrefix}-delivery` : undefined}>
            {formatCents(totals.deliveryFeeCents)}
          </span>
        </div>
      )}
      <div className="flex justify-between font-extrabold text-[var(--tinta)]">
        <span>TOTAL</span>
        <span data-testid={testIdPrefix ? `${testIdPrefix}-total` : undefined}>
          {formatCents(totals.totalCents)}
        </span>
      </div>
      <div className="flex justify-between text-base font-extrabold text-[var(--rosa-texto)]">
        <span>Depósito del 50% a pagar ahora</span>
        <span data-testid={testIdPrefix ? `${testIdPrefix}-deposit` : "summary-deposit"}>
          {formatCents(totals.depositCents)}
        </span>
      </div>
      <div className="flex justify-between font-bold text-[var(--teal-oscuro)]">
        <span>Resto a pagar el día de la entrega</span>
        <span data-testid={testIdPrefix ? `${testIdPrefix}-balance` : "summary-balance"}>
          {formatCents(totals.balanceCents)}
        </span>
      </div>
    </div>
  );
}

export function CheckoutStepper({
  onBackToCart,
  onContinueShopping,
  onOrderCompleted,
  onOpenReview,
}: CheckoutStepperProps) {
  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);
  const showToast = useCartStore((s) => s.showToast);

  const minDateIso = useMemo(() => getMinDeliveryDateIso(MIN_LEAD_DAYS), []);
  const liveLines = useMemo(() => toCheckoutOrderLines(items), [items]);
  const liveSubtotalCents = useMemo(
    () => liveLines.reduce((acc, l) => acc + l.lineTotalCents, 0),
    [liveLines]
  );

  const [step, setStep] = useState<CheckoutStep>(1);
  const contentRef = useRef<HTMLDivElement>(null);
  const [form, setForm] = useState<CheckoutStep1Data>({
    fullName: "",
    phone: "",
    email: "",
    deliveryDate: minDateIso,
    deliveryTime: "3:00 PM",
    deliveryMethod: "Retiro",
    address: "",
    reference: "",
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
  const [summaryConfirmed, setSummaryConfirmed] = useState(false);

  const liveTotals = useMemo(
    () =>
      calculateOrderTotalsCents(
        liveSubtotalCents,
        form.deliveryMethod === "Delivery"
      ),
    [liveSubtotalCents, form.deliveryMethod]
  );

  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0 });
  }, [step]);

  const validateField = (field: keyof CheckoutStep1Data, nextForm: CheckoutStep1Data) => {
    const schema = createCheckoutStep1Schema(MIN_LEAD_DAYS);
    const result = schema.safeParse(nextForm);
    if (result.success) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
      return;
    }
    const issue = result.error.issues.find((item) => item.path[0] === field);
    setErrors((prev) => ({ ...prev, [field]: issue?.message }));
  };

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

  const handleStep1Next = () => {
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
    setSummaryConfirmed(false);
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

  const confirmedTotals = confirmed
    ? calculateOrderTotalsCents(
        confirmed.lines.reduce((acc, l) => acc + l.lineTotalCents, 0),
        confirmed.customer.deliveryMethod === "Delivery"
      )
    : null;

  const whatsappUrl = confirmed
    ? buildWhatsAppUrl(buildCheckoutOrderMessage(confirmed))
    : "";

  const goBack = () => {
    if (step === 1) {
      onBackToCart();
      return;
    }
    if (step === 4) {
      setStep(3);
      return;
    }
    setStep((prev) => (prev - 1) as CheckoutStep);
  };

  const primaryLabel =
    step === 1
      ? "Continuar al resumen"
      : step === 2
        ? `Elegir banco (${formatCents(liveTotals.depositCents)})`
        : step === 3
          ? isGenerating
            ? "Generando factura…"
            : "Generar factura"
          : "Enviar pedido por WhatsApp";

  const primaryDisabled =
    (step === 2 && !summaryConfirmed) || (step === 3 && isGenerating);

  const runPrimary = () => {
    if (step === 1) {
      handleStep1Next();
      return;
    }
    if (step === 2) {
      if (!summaryConfirmed) return;
      setStep(3);
      return;
    }
    if (step === 3) {
      handleConfirmAndGenerate();
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col" data-testid="checkout-stepper">
      <nav
        aria-label="Pasos del pedido"
        className="sticky top-0 z-10 border-b border-[var(--rosa)]/15 bg-[var(--crema)] px-4 py-2"
      >
        <ol className="grid grid-cols-4 gap-1.5">
          {([1, 2, 3, 4] as CheckoutStep[]).map((num) => {
            const isCurrent = step === num;
            const isDone = step > num;
            const canGoBack = isDone || (step === 4 && num < 4);
            return (
              <li key={num} aria-current={isCurrent ? "step" : undefined}>
                <button
                  type="button"
                  disabled={!canGoBack && !isCurrent}
                  onClick={() => {
                    if (canGoBack) setStep(num);
                  }}
                  className={`flex min-h-[44px] w-full flex-col items-center rounded-xl px-1 py-2 text-center text-[11px] font-extrabold transition ${
                    isCurrent
                      ? "bg-[var(--rosa-cta)] text-white shadow-sm"
                      : isDone
                        ? "bg-[var(--menta-suave)] text-[var(--menta-fuerte)]"
                        : "bg-white text-[var(--tinta)]/55 ring-1 ring-[var(--rosa)]/15"
                  } disabled:cursor-default`}
                >
                  <span className="text-xs">{isDone ? "✓" : num}</span>
                  <span className="truncate">{STEP_LABELS[num]}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <div
        ref={contentRef}
        className="min-h-0 flex-1 overflow-y-auto px-4 py-4 pb-36"
      >
        {step === 1 && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleStep1Next();
            }}
            noValidate
            className="space-y-3.5"
            data-testid="checkout-step-1"
          >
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
                onBlur={() => validateField("fullName", form)}
                placeholder="Ej. María Rodríguez"
                aria-invalid={Boolean(errors.fullName)}
                className={FIELD_CLASS}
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
                maxLength={16}
                value={maskDominicanPhoneInput(form.phone) || form.phone}
                onChange={(e) =>
                  setForm((f) => ({ ...f, phone: maskDominicanPhoneInput(e.target.value) }))
                }
                onBlur={() => validateField("phone", form)}
                placeholder="(809) 555-1234"
                aria-invalid={Boolean(errors.phone)}
                className={FIELD_CLASS}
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
                onBlur={() => validateField("email", form)}
                placeholder="correo@ejemplo.com"
                aria-invalid={Boolean(errors.email)}
                className={FIELD_CLASS}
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
                  onBlur={() => validateField("deliveryDate", form)}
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
                  onBlur={() => validateField("deliveryTime", form)}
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

            <fieldset className="scroll-mt-4 pb-2">
              <legend className="mb-1.5 text-xs font-bold text-[var(--tinta)]">
                Método de entrega *
              </legend>
              <div className="grid grid-cols-2 gap-2">
                {(["Retiro", "Delivery"] as const).map((method) => {
                  const active = form.deliveryMethod === method;
                  return (
                    <label
                      key={method}
                      className={`relative flex min-h-[44px] cursor-pointer items-center justify-center rounded-xl border-2 px-3 py-2 text-sm font-bold transition ${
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
                        onChange={() =>
                          setForm((f) => ({
                            ...f,
                            deliveryMethod: method,
                            address: method === "Retiro" ? "" : f.address,
                            reference: method === "Retiro" ? "" : f.reference,
                          }))
                        }
                        className="absolute h-px w-px opacity-0"
                      />
                      {method === "Retiro" ? "Retiro en local" : "Delivery"}
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {form.deliveryMethod === "Delivery" && (
              <>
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
                    onBlur={() => validateField("address", form)}
                    placeholder="Calle, número, edificio y sector"
                    aria-invalid={Boolean(errors.address)}
                    className={FIELD_CLASS}
                  />
                  {errors.address && (
                    <p role="alert" className="mt-1 text-xs font-bold text-[var(--rosa-texto)]">
                      {errors.address}
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="co-reference" className="mb-1 block text-xs font-bold text-[var(--tinta)]">
                    Referencia (opcional)
                  </label>
                  <input
                    id="co-reference"
                    type="text"
                    maxLength={160}
                    value={form.reference}
                    onChange={(e) => setForm((f) => ({ ...f, reference: e.target.value }))}
                    placeholder="Ej. Frente al parque, portón blanco"
                    className={FIELD_CLASS}
                  />
                </div>
                <p className="text-xs font-semibold text-[var(--tinta)]/75">
                  Cargo de delivery: {formatCents(liveTotals.deliveryFeeCents)}
                </p>
              </>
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
          </form>
        )}

        {step === 2 && (
          <div className="space-y-4" data-testid="checkout-step-2">
            <h3 className="text-base font-extrabold text-[var(--teal-oscuro)]">
              2. Resumen del pedido
            </h3>

            <div className="rounded-2xl border border-[var(--rosa)]/20 bg-white p-3.5 text-sm">
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="font-extrabold text-[var(--teal-oscuro)]">Datos del cliente</p>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="min-h-[44px] text-xs font-extrabold text-[var(--rosa-texto)] underline"
                >
                  Editar
                </button>
              </div>
              <p className="font-bold text-[var(--tinta)]">{form.fullName}</p>
              <p className="text-[var(--tinta)]/75">{formatDominicanPhoneDisplay(form.phone)}</p>
              {form.email && <p className="text-[var(--tinta)]/75">{form.email}</p>}
              <p className="mt-2 text-[var(--tinta)]/80">
                {formatIsoToDdMmYyyy(form.deliveryDate)} · {form.deliveryTime}
              </p>
              <p className="text-[var(--tinta)]/80">
                Método: {form.deliveryMethod === "Retiro" ? "Retiro en local" : "Delivery"}
              </p>
              {form.deliveryMethod === "Delivery" && form.address && (
                <p className="text-[var(--tinta)]/75">{form.address}</p>
              )}
              {form.deliveryMethod === "Delivery" && form.reference && (
                <p className="text-[var(--tinta)]/75">Ref: {form.reference}</p>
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

            <TotalsBreakdown totals={liveTotals} />

            <div className="flex items-start gap-2.5 rounded-2xl bg-[var(--menta-suave)] p-3.5 text-xs font-semibold text-[var(--teal-oscuro)]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--menta-fuerte)]" aria-hidden="true" />
              <p>
                <strong>Política de encargo:</strong> {PAYMENT_COPY.policyShort}
                {liveTotals.deliveryFeeCents > 0
                  ? " El total incluye el cargo de delivery."
                  : ""}
              </p>
            </div>

            <label className="flex min-h-[44px] items-start gap-3 rounded-2xl border border-[var(--rosa)]/25 bg-white p-3 text-sm font-semibold text-[var(--tinta)]">
              <input
                type="checkbox"
                data-testid="summary-confirm-checkbox"
                checked={summaryConfirmed}
                onChange={(e) => setSummaryConfirmed(e.target.checked)}
                className="mt-1 h-5 w-5 accent-[var(--rosa-cta)]"
              />
              <span>Revisé mis datos y el total</span>
            </label>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4" data-testid="checkout-step-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-extrabold text-[var(--teal-oscuro)]">
                3. Pago por depósito (50%)
              </h3>
              <span className="rounded-full bg-[var(--rosa-suave)] px-3 py-1 text-xs font-extrabold text-[var(--rosa-texto)]">
                {formatCents(liveTotals.depositCents)}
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
          </div>
        )}

        {step === 4 && confirmed && confirmedTotals && (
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
                  {confirmed.customer.deliveryTime} (
                  {confirmed.customer.deliveryMethod === "Retiro"
                    ? "Retiro en local"
                    : "Delivery"}
                  )
                </p>
                {confirmed.customer.deliveryMethod === "Delivery" && confirmed.customer.address && (
                  <p>
                    <strong>Dirección:</strong> {confirmed.customer.address}
                  </p>
                )}
                {confirmed.customer.deliveryMethod === "Delivery" && confirmed.customer.reference && (
                  <p>
                    <strong>Referencia:</strong> {confirmed.customer.reference}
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
                  <span className="font-bold">{formatCents(confirmedTotals.subtotalCents)}</span>
                </div>
                {confirmedTotals.deliveryFeeCents > 0 && (
                  <div className="flex justify-between text-[var(--tinta)]/80">
                    <span>Cargo de delivery</span>
                    <span className="font-bold">
                      {formatCents(confirmedTotals.deliveryFeeCents)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between font-extrabold text-[var(--tinta)]">
                  <span>TOTAL</span>
                  <span>{formatCents(confirmedTotals.totalCents)}</span>
                </div>
                <div className="flex items-baseline justify-between gap-2 text-xs font-black text-[var(--rosa-texto)] sm:text-sm">
                  <span>DEPÓSITO 50% a pagar ahora</span>
                  <span className="shrink-0">{formatCents(confirmedTotals.depositCents)}</span>
                </div>
                <div className="flex justify-between font-bold text-[var(--teal-oscuro)]">
                  <span>Resto a pagar el día de la entrega</span>
                  <span>{formatCents(confirmedTotals.balanceCents)}</span>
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

              {confirmed.customer.deliveryMethod === "Retiro" && (
                <p
                  data-testid="pickup-location-notice"
                  className="mt-3 rounded-xl bg-[var(--rosa-suave-bg)] px-3 py-2 text-center text-xs font-extrabold text-[var(--teal-oscuro)]"
                >
                  {PAYMENT_COPY.pickupLocationNotice}
                </p>
              )}

              <p className="mt-3 text-center text-xs font-extrabold text-[var(--rosa-texto)]">
                {PAYMENT_COPY.sendProofWhatsApp}
              </p>
            </div>

            <p className="rounded-xl bg-[var(--rosa-suave-bg)] px-3 py-2 text-[11px] font-semibold text-[var(--tinta)]/80">
              Nota: WhatsApp no permite adjuntar imágenes automáticamente desde el enlace.
              Justo después de enviar el mensaje, adjunta la foto de tu comprobante en el chat.
            </p>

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
                  className="mt-2 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--menta-fuerte)] px-4 py-1.5 text-xs font-extrabold text-white"
                >
                  Sí, vaciar carrito y finalizar
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onOpenReview}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full bg-[var(--rosa-suave)]/70 px-4 py-2 text-xs font-extrabold text-[var(--rosa-texto)] transition hover:bg-[var(--rosa-suave)]"
            >
              <Star className="h-4 w-4 fill-amber-400 text-amber-500" aria-hidden="true" />
              Califica nuestro servicio
            </button>
          </div>
        )}
      </div>

      <div className="sticky bottom-0 z-10 border-t border-[var(--rosa)]/20 bg-white px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="mb-2 flex items-center justify-between text-sm font-extrabold text-[var(--tinta)]">
          <span>TOTAL</span>
          <span data-testid="checkout-sticky-total">{formatCents(liveTotals.totalCents)}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goBack}
            className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-full border border-[var(--rosa)]/30 bg-white px-3 py-2 text-sm font-bold text-[var(--tinta)]"
          >
            ← Volver
          </button>
          {step === 4 && whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="whatsapp-order-link"
              onClick={() => setSentToWhatsApp(true)}
              className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full bg-[var(--whatsapp-cta)] px-4 py-2 text-sm font-extrabold text-white shadow-md"
            >
              <WhatsAppIcon className="h-5 w-5" />
              <span>{primaryLabel}</span>
            </a>
          ) : (
            <button
              type="button"
              disabled={primaryDisabled}
              data-testid={
                step === 1
                  ? "checkout-next-2"
                  : step === 2
                    ? "checkout-next-3"
                    : "checkout-generate-invoice"
              }
              onClick={runPrimary}
              className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--rosa-cta)] px-4 py-2 text-sm font-extrabold text-white shadow-md transition hover:bg-[var(--rosa-fuerte)] disabled:opacity-50"
            >
              {primaryLabel}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={onContinueShopping}
          className="mt-2 inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-[var(--rosa)]/25 bg-white px-4 py-2 text-xs font-bold text-[var(--tinta)]"
        >
          Seguir comprando
        </button>
      </div>
    </div>
  );
}
