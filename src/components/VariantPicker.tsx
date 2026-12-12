"use client";

import type { Variant } from "@/data/catalog";
import { formatMoney } from "@/lib/money";

type VariantPickerProps = {
  productId: string;
  productName: string;
  variants: readonly Variant[];
  selectedVariantId: string;
  onSelect: (variantId: string) => void;
};

export function VariantPicker({
  productId,
  productName,
  variants,
  selectedVariantId,
  onSelect,
}: VariantPickerProps) {
  return (
    <div
      role="radiogroup"
      aria-label={`Presentaciones de ${productName}`}
      className="flex flex-wrap items-center justify-center gap-1.5"
    >
      {variants.map((variant) => {
        const isSelected = variant.id === selectedVariantId;
        return (
          <button
            key={`${productId}-${variant.id}`}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onSelect(variant.id)}
            className={`inline-flex min-h-[38px] items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-bold transition ${
              isSelected
                ? "border-[var(--rosa-cta)] bg-[var(--rosa-suave)] text-[var(--rosa-texto)]"
                : "border-[var(--tinta)]/15 bg-white text-[var(--tinta)]/80 hover:border-[var(--rosa)]"
            }`}
          >
            <span>{variant.label}</span>
            <span className="opacity-80">{formatMoney(variant.price)}</span>
          </button>
        );
      })}
    </div>
  );
}
