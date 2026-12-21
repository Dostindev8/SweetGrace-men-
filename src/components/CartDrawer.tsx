"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { getFullProductTitle } from "@/data/catalog";
import { getProductImage } from "@/data/product-images";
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

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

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
  const [dragOffset, setDragOffset] = useState(0);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const dragStartY = useRef<number | null>(null);
  const savedScrollY = useRef(0);

  const resolvedItems = resolveCartItems(items);
  const total = calculateCartTotal(items);
  const split = calculateDepositSplitCents(pesosToCents(total));

  const closeAndKeepPlace = () => {
    closeDrawer();
  };

  useEffect(() => {
    if (!isOpen) {
      setInCheckout(false);
      setConfirmClear(false);
      setDragOffset(0);
      return;
    }

    const triggerEl = returnFocusRef.current;
    savedScrollY.current = window.scrollY;
    const body = document.body;
    const prev = {
      overflow: body.style.overflow,
      position: body.style.position,
      top: body.style.top,
      width: body.style.width,
      paddingRight: body.style.paddingRight,
    };
    const scrollbarGap = window.innerWidth - document.documentElement.clientWidth;
    body.style.overflow = "hidden";
    body.style.position = "fixed";
    body.style.top = `-${savedScrollY.current}px`;
    body.style.width = "100%";
    if (scrollbarGap > 0) {
      body.style.paddingRight = `${scrollbarGap}px`;
    }

    const vv = window.visualViewport;
    const syncViewport = () => {
      if (!vv) return;
      document.documentElement.style.setProperty("--vvh", `${Math.round(vv.height)}px`);
    };
    syncViewport();
    vv?.addEventListener("resize", syncViewport);
    vv?.addEventListener("scroll", syncViewport);

    const focusTarget = closeBtnRef.current ?? drawerRef.current;
    focusTarget?.focus();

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
      body.style.overflow = prev.overflow;
      body.style.position = prev.position;
      body.style.top = prev.top;
      body.style.width = prev.width;
      body.style.paddingRight = prev.paddingRight;
      window.scrollTo({ top: savedScrollY.current, left: 0, behavior: "auto" });
      document.removeEventListener("keydown", handleKeyDown);
      vv?.removeEventListener("resize", syncViewport);
      vv?.removeEventListener("scroll", syncViewport);
      document.documentElement.style.removeProperty("--vvh");
      triggerEl?.focus({ preventScroll: true });
    };
  }, [isOpen, closeDrawer, returnFocusRef]);

  if (!isOpen) return null;

  const reduced = prefersReducedMotion();

  return (
    <div
      className={`sg-cart-backdrop fixed inset-0 z-50 flex items-end justify-center bg-black/45 md:items-stretch md:justify-end ${
        reduced ? "" : "sg-cart-backdrop-in"
      }`}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeAndKeepPlace();
      }}
    >
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        tabIndex={-1}
        data-testid="cart-drawer"
        className={`flex w-full flex-col bg-[var(--crema)] pb-[env(safe-area-inset-bottom)] shadow-2xl outline-none md:h-full md:max-w-md md:rounded-l-3xl ${
          reduced ? "" : "sg-cart-panel-in"
        } ${inCheckout ? "h-[min(92dvh,var(--vvh,92dvh))] md:h-full" : "max-h-[min(92dvh,var(--vvh,92dvh))] rounded-t-3xl md:max-h-none md:rounded-t-none"}`}
        style={{
          transform: dragOffset > 0 ? `translateY(${dragOffset}px)` : undefined,
        }}
      >
        <div
          className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--rosa)]/20 bg-white px-4 py-3 md:rounded-tl-3xl"
          onTouchStart={(e) => {
            if (window.matchMedia("(min-width: 768px)").matches) return;
            dragStartY.current = e.touches[0]?.clientY ?? null;
          }}
          onTouchMove={(e) => {
            if (dragStartY.current == null) return;
            const current = e.touches[0]?.clientY ?? dragStartY.current;
            setDragOffset(Math.max(0, current - dragStartY.current));
          }}
          onTouchEnd={() => {
            if (dragOffset > 80) {
              closeAndKeepPlace();
            }
            setDragOffset(0);
            dragStartY.current = null;
          }}
        >
          <div className="flex min-w-0 items-center gap-2">
            <span
              className="mx-auto hidden h-1.5 w-12 rounded-full bg-[var(--rosa)]/40 max-md:block"
              aria-hidden="true"
            />
            <ShoppingBag className="h-5 w-5 shrink-0 text-[var(--rosa-texto)]" aria-hidden="true" />
            <h2
              id="cart-drawer-title"
              className="truncate text-xl font-extrabold text-[var(--tinta)]"
            >
              {inCheckout ? "Finalizar Pedido" : "Tu carrito"}
            </h2>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={closeAndKeepPlace}
            aria-label="Cerrar carrito"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--rosa)]/40 bg-[var(--rosa-suave)] text-[var(--tinta)] transition hover:bg-[var(--rosa)]/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--rosa-fuerte)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {discardedNotice > 0 && (
          <div
            role="status"
            className="mx-4 mt-3 flex items-center justify-between gap-2 rounded-xl border border-[var(--rosa)]/35 bg-[var(--rosa-suave)]/70 p-3 text-xs font-semibold text-[var(--tinta)]"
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

        {inCheckout ? (
          <div className="flex min-h-0 flex-1 flex-col">
            <CheckoutStepper
              onBackToCart={() => setInCheckout(false)}
              onContinueShopping={closeAndKeepPlace}
              onOrderCompleted={() => {
                setInCheckout(false);
                closeDrawer();
              }}
              onOpenReview={onOpenReview}
            />
          </div>
        ) : (
          <>
            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
              {resolvedItems.length === 0 ? (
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
                    onClick={closeAndKeepPlace}
                    className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--rosa-cta)] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[var(--rosa-fuerte)]"
                  >
                    Ver el menú
                  </a>
                </div>
              ) : (
                <div className="space-y-4">
                  <ul className="space-y-3" aria-label="Productos en el carrito">
                    {resolvedItems.map((item) => {
                      const title = getFullProductTitle(item.product);
                      const image = item.product.image ?? getProductImage(item.productId);
                      return (
                        <li
                          key={`${item.productId}-${item.variantId}`}
                          className="rounded-2xl border border-[var(--rosa)]/20 bg-white p-3 shadow-sm"
                        >
                          <div className="flex items-start gap-3">
                            <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[var(--rosa-suave-bg)]">
                              <Image
                                src={image.src}
                                alt=""
                                width={56}
                                height={56}
                                className={`h-14 w-14 ${image.fit === "contain" ? "object-contain" : "object-cover"}`}
                              />
                            </span>
                            <div className="min-w-0 flex-1">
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
                              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--tinta)]/70 transition hover:bg-[var(--rosa-suave)] hover:text-[var(--rosa-texto)]"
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
                                className="inline-flex h-11 w-11 items-center justify-center rounded-l-full text-[var(--tinta)] transition hover:bg-[var(--rosa-suave)] disabled:opacity-40"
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
                                className="inline-flex h-11 w-11 items-center justify-center rounded-r-full text-[var(--tinta)] transition hover:bg-[var(--rosa-suave)] disabled:opacity-40"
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

                  <div className="flex items-center justify-between border-t border-[var(--rosa)]/20 pt-3">
                    {!confirmClear ? (
                      <button
                        type="button"
                        onClick={() => setConfirmClear(true)}
                        className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-bold text-[var(--tinta)]/70 underline hover:text-[var(--rosa-texto)]"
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
                          className="min-h-[44px] rounded-full bg-[var(--rosa-cta)] px-3 py-1 font-bold text-white"
                        >
                          Confirmar
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmClear(false)}
                          className="min-h-[44px] rounded-full border border-[var(--tinta)]/20 bg-white px-3 py-1 font-bold text-[var(--tinta)]"
                        >
                          Cancelar
                        </button>
                      </div>
                    )}
                  </div>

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
                    Todos los pedidos se confirman con el 50% de depósito. El cargo
                    de delivery se suma en el resumen si eliges Delivery.
                  </p>
                </div>
              )}
            </div>

            {resolvedItems.length > 0 && (
              <div className="sticky bottom-0 border-t border-[var(--rosa)]/20 bg-white px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                <div className="mb-2 flex items-center justify-between text-sm font-extrabold text-[var(--tinta)]">
                  <span>Subtotal</span>
                  <span>{formatCents(split.totalCents)}</span>
                </div>
                <button
                  type="button"
                  data-testid="start-checkout-btn"
                  onClick={() => setInCheckout(true)}
                  className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[var(--rosa-cta)] px-6 py-3 text-base font-extrabold text-white shadow-md transition hover:bg-[var(--rosa-fuerte)] active:scale-[0.98]"
                >
                  <span>Continuar con el pedido</span>
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={closeAndKeepPlace}
                  className="mt-2 inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-[var(--rosa)]/30 bg-white px-4 py-2 text-sm font-bold text-[var(--tinta)]"
                >
                  Seguir comprando
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
