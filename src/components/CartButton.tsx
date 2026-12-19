"use client";

import { forwardRef } from "react";
import { ShoppingCart } from "lucide-react";
import { calculateCartCount, calculateCartTotal } from "@/lib/cart";
import { formatMoney } from "@/lib/money";
import { useCartStore } from "@/store/cart";

export const CartButton = forwardRef<HTMLButtonElement>(function CartButton(
  _props,
  ref
) {
  const items = useCartStore((s) => s.items);
  const hydrated = useCartStore((s) => s.hydrated);
  const isDrawerOpen = useCartStore((s) => s.isDrawerOpen);
  const openDrawer = useCartStore((s) => s.openDrawer);

  if (!hydrated) return null;

  const count = calculateCartCount(items);
  const total = calculateCartTotal(items);

  return (
    <button
      ref={ref}
      type="button"
      onClick={openDrawer}
      data-testid="cart-fab"
      aria-label={`Tu carrito, ${count} ${count === 1 ? "producto" : "productos"}, total ${formatMoney(total)}`}
      aria-hidden={isDrawerOpen || undefined}
      tabIndex={isDrawerOpen ? -1 : 0}
      className={`fixed left-4 z-30 inline-flex min-h-[48px] max-w-[calc(100vw-6.5rem)] items-center gap-2 rounded-full bg-[var(--rosa-cta)] px-4 py-3 text-sm font-extrabold text-white shadow-lg transition hover:bg-[var(--rosa-fuerte)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--rosa-fuerte)] ${
        isDrawerOpen ? "pointer-events-none invisible" : ""
      }`}
      style={{
        bottom: "max(1rem, env(safe-area-inset-bottom, 0px))",
      }}
    >
      <span className="relative inline-flex">
        <ShoppingCart className="h-5 w-5" aria-hidden="true" />
        <span
          className="absolute -top-2 -right-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-[10px] font-black text-[var(--rosa-texto)]"
          aria-hidden="true"
        >
          {count}
        </span>
      </span>
      <span className="truncate">Tu carrito</span>
      <span className="shrink-0 rounded-full bg-white/20 px-2.5 py-0.5 text-xs">
        {formatMoney(total)}
      </span>
    </button>
  );
});
