"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { getFullProductTitle } from "@/data/catalog";
import { calculateCartTotal, resolveCartItems } from "@/lib/cart";
import {
  calculateDepositSplitCents,
  formatCents,
  formatMoney,
  pesosToCents,
} from "@/lib/money";
import { MAX_QUANTITY, MIN_QUANTITY } from "@/lib/schema";
import { useCartStore } from "@/store/cart";
import { CheckoutStepper } from "@/components/CheckoutStepper";

type CartDrawerProps = {
  returnFocusRef: React.RefObject<HTMLButtonElement | null>;
  onOpenReview: () => void;
};

export function CartDrawer({ returnFocusRef, onOpenReview }: CartDrawerProps) {
  const isOpen = useCartStore((s) => s.isDrawerOpen);
  const closeDrawer = useCartStore((s) => s.closeDrawer);
  const items = useCartStore((s) => s.items);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const clearCart = useCartStore((s) => s.clearCart);
  const discardedNotice = useCartStore((s) => s.discardedNotice);
  const dismissDiscardedNotice = useCartStore((s) => s.dismissDiscardedNotice);

  const [confirmClear, setConfirmClear] = useState(false);
  const [inCheckout, setInCheckout] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const resolvedItems = resolveCartItems(items);
  const total = calculateCartTotal(items);
  const split = calculateDepositSplitCents(pesosToCents(total));

  useEffect(() => {
    if (!isOpen) {
      setInCheckout(false);
      setConfirmClear(false);
      return;
    }

    const triggerEl = returnFocusRef.current;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDrawer();
        return;
      }

      if (event.key === "Tab" && drawerRef.current) {
        const focusables = drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!first || !last) return;

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      triggerEl?.focus();
    };
  }, [isOpen, closeDrawer, returnFocusRef]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-end bg-black/45 backdrop-blur-[2px] md:items-stretch"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeDrawer();
      }}
    >
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        data-testid="cart-drawer"
        className="flex max-h-[92dvh] w-full flex-col rounded-t-3xl bg-[var(--crema)] pb-[env(safe-area-inset-bottom)] shadow-2xl md:h-full md:max-h-none md:max-w-md md:rounded-t-none md:rounded-l-3xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between rounded-t-3xl border-b border-[var(--rosa)]/20 bg-white px-5 py-4 md:rounded-tl-3xl md:rounded-tr-none">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-[var(--rosa-texto)]" aria-hidden="true" />
            <h2
              id="cart-drawer-title"
              className="text-xl font-extrabold text-[var(--tinta)]"
            >
              {inCheckout ? "Finalizar Pedido" : "Tu Pedido"}
            </h2>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={closeDrawer}
            aria-label="Cerrar carrito"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--rosa)]/30 bg-[var(--rosa-suave)]/60 text-[var(--tinta)] transition hover:bg-[var(--rosa-suave)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {discardedNotice > 0 && (
            <div
              role="status"
              className="mb-4 flex items-center justify-between gap-2 rounded-xl border border-[var(--rosa)]/35 bg-[var(--rosa-suave)]/70 p-3 text-xs font-semibold text-[var(--tinta)]"
            >
              <span>
                Se descartaron {discardedNotice} ítem(s) que ya no están
                disponibles en el catálogo oficial.
              </span>
              <button
                type="button"
                onClick={dismissDiscardedNotice}
                className="shrink-0 font-extrabold text-[var(--rosa-texto)] underline"
              >
                Entendido
              </button>
            </div>
          )}

          {resolvedItems.length === 0 && !inCheckout ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--rosa-suave)] text-[var(--rosa-texto)]">
                <ShoppingBag className="h-8 w-8" aria-hidden="true" />
              </div>
              <p className="mt-4 text-lg font-extrabold text-[var(--tinta)]">
                Tu carrito está vacío
              </p>
              <p className="mt-1 text-sm text-[var(--tinta)]/75">
                Agrega tus postres favoritos del menú para armar tu pedido.
              </p>
              <a
                href="#menu"
                onClick={closeDrawer}
                className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--rosa-cta)] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[var(--rosa-fuerte)]"
              >
                Ver menú
              </a>
            </div>
          ) : inCheckout ? (
            <CheckoutStepper
              onBackToCart={() => setInCheckout(false)}
              onOrderCompleted={() => {
                setInCheckout(false);
                closeDrawer();
              }}
              onOpenReview={onOpenReview}
            />
          ) : (
            <div className="space-y-5">
              {/* Cart lines */}
              <ul className="space-y-3" aria-label="Productos en el carrito">
                {resolvedItems.map((item) => {
                  const title = getFullProductTitle(item.product);
                  return (
                    <li
                      key={`${item.productId}-${item.variantId}`}
                      className="rounded-2xl border border-[var(--rosa)]/20 bg-white p-3.5 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-[var(--tinta)]">{title}</p>
                          <p className="text-xs font-semibold text-[var(--tinta)]/70">
                            {item.variant.label} · {formatMoney(item.unitPrice)} c/u
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            removeItem(item.productId, item.variantId)
                          }
                          aria-label={`Eliminar ${title} (${item.variant.label})`}
                          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--tinta)]/60 transition hover:bg-[var(--rosa-suave)] hover:text-[var(--rosa-texto)]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-3">
                        <div className="inline-flex items-center rounded-full border border-[var(--rosa)]/30 bg-[var(--crema)]">
                          <button
                            type="button"
                            aria-label={`Reducir cantidad de ${title}`}
                            onClick={() =>
                              updateQuantity(
                                item.productId,
                                item.variantId,
                                Math.max(MIN_QUANTITY, item.quantity - 1)
                              )
                            }
                            disabled={item.quantity <= MIN_QUANTITY}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-l-full text-[var(--tinta)] transition hover:bg-[var(--rosa-suave)] disabled:opacity-40"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span className="min-w-7 text-center text-sm font-extrabold text-[var(--tinta)]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Aumentar cantidad de ${title}`}
                            onClick={() =>
                              updateQuantity(
                                item.productId,
                                item.variantId,
                                Math.min(MAX_QUANTITY, item.quantity + 1)
                              )
                            }
                            disabled={item.quantity >= MAX_QUANTITY}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-r-full text-[var(--tinta)] transition hover:bg-[var(--rosa-suave)] disabled:opacity-40"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <p className="text-base font-extrabold text-[var(--rosa-texto)]">
                          {formatMoney(item.lineTotal)}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Clear cart inline confirmation */}
              <div className="flex items-center justify-between border-t border-[var(--rosa)]/20 pt-3">
                {!confirmClear ? (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-bold text-[var(--tinta)]/70 underline hover:text-[var(--rosa-texto)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Vaciar carrito
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-[var(--tinta)]">
                      ¿Vaciar todo?
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        clearCart();
                        setConfirmClear(false);
                      }}
                      className="rounded-full bg-[var(--rosa-cta)] px-3 py-1 font-bold text-white"
                    >
                      Confirmar
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="rounded-full border border-[var(--tinta)]/20 bg-white px-3 py-1 font-bold text-[var(--tinta)]"
                    >
                      Cancelar
                    </button>
                  </div>
                )}
              </div>

              {/* Live 50% deposit breakdown */}
              <div
                className="space-y-1.5 rounded-2xl border border-[var(--rosa)]/25 bg-white p-4 text-sm"
                aria-live="polite"
              >
                <div className="flex justify-between text-[var(--tinta)]/80">
                  <span>Subtotal</span>
                  <span data-testid="cart-total-amount" className="font-bold">
                    {formatCents(split.totalCents)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-extrabold text-[var(--rosa-texto)]">
                  <span>Depósito inicial (50%)</span>
                  <span data-testid="cart-deposit-amount">
                    {formatCents(split.depositCents)}
                  </span>
                </div>
                <div className="flex justify-between text-xs font-bold text-[var(--teal-oscuro)]">
                  <span>Saldo el día de la entrega</span>
                  <span>{formatCents(split.balanceCents)}</span>
                </div>
              </div>

              <p className="rounded-xl bg-[var(--menta-suave)] px-3.5 py-2.5 text-xs font-semibold text-[var(--tinta)]">
                Todos los pedidos se confirman con el 50% de depósito. El total no
                incluye delivery.
              </p>

              <button
                type="button"
                data-testid="start-checkout-btn"
                onClick={() => setInCheckout(true)}
                className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[var(--rosa-cta)] px-6 py-3 text-base font-extrabold text-white shadow-md transition hover:bg-[var(--rosa-fuerte)] active:scale-[0.98]"
              >
                <span>Continuar al pedido</span>
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
