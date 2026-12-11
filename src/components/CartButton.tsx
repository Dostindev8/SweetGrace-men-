"use client";

import { ShoppingCart } from "lucide-react";
import { calculateCartCount, calculateCartTotal } from "@/lib/cart";
import { formatMoney } from "@/lib/money";
import { useCartStore } from "@/store/cart";

export function CartButton() {
  const items = useCartStore((s) => s.items);
  const hydrated = useCartStore((s) => s.hydrated);
  const openDrawer = useCartStore((s) => s.openDrawer);

  if (!hydrated) return null;

  const count = calculateCartCount(items);
  if (count === 0) return null;

  const total = calculateCartTotal(items);

  return (
    <button
      type="button"
      onClick={openDrawer}
      aria-label={`Ver carrito con ${count} productos, total ${formatMoney(total)}`}
      className="fixed bottom-4 left-4 z-30 inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-[var(--rosa-cta)] px-5 py-3 text-sm font-extrabold text-white shadow-lg transition hover:bg-[var(--rosa-fuerte)]"
      style={{ marginBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <ShoppingCart className="h-5 w-5" aria-hidden="true" />
      <span>Ver pedido ({count})</span>
      <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs">
        {formatMoney(total)}
      </span>
    </button>
  );
}
