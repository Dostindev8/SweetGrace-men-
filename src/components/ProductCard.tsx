"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Check, ShoppingCart } from "lucide-react";
import {
  getFullProductTitle,
  type Product,
} from "@/data/catalog";
import { getProductImage } from "@/data/product-images";
import { formatMoney } from "@/lib/money";
import { useCartStore } from "@/store/cart";
import { SeasonalBadge } from "@/components/SeasonalBadge";
import { VariantPicker } from "@/components/VariantPicker";

type ProductCardProps = {
  product: Product;
};

export function ProductCard({ product }: ProductCardProps) {
  const defaultVariant = product.variants[0];
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    defaultVariant?.id ?? ""
  );
  const [justAdded, setJustAdded] = useState(false);
  const timerRef = useRef<number | null>(null);

  const addItem = useCartStore((s) => s.addItem);
  const showToast = useCartStore((s) => s.showToast);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? defaultVariant;

  if (!activeVariant) return null;

  const fullTitle = getFullProductTitle(product);
  const image = product.image ?? getProductImage(product.id);
  const showVariantPicker = product.variants.length > 1;

  const handleAdd = () => {
    addItem(product.id, activeVariant.id, 1);
    showToast(`Agregado: ${fullTitle} · ${activeVariant.label}`);
    setJustAdded(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setJustAdded(false), 950);
  };

  return (
    <article
      data-testid={`product-card-${product.id}`}
      className="sg-card flex h-full flex-col overflow-hidden border border-[var(--rosa)]/12 p-3 sm:p-4"
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-[18px] bg-[#FBEDEA]">
        <div
          className={`relative h-full w-full ${image.fit === "contain" ? "p-3 sm:p-4" : ""}`}
        >
          <Image
            src={image.src}
            alt={image.alt}
            fill
            sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 24vw"
            className={image.fit === "contain" ? "object-contain" : "object-cover"}
            loading="lazy"
            decoding="async"
          />
        </div>
        {product.seasonal && (
          <div className="absolute top-2 left-2 z-10">
            <SeasonalBadge />
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-1 flex-col items-center text-center">
        <h3 className="text-base leading-snug font-extrabold text-[var(--teal-oscuro)] sm:text-lg">
          {product.name}
          {product.seasonal ? "*" : ""}
        </h3>

        {showVariantPicker && (
          <div className="mt-2 w-full">
            <VariantPicker
              productId={product.id}
              productName={fullTitle}
              variants={product.variants}
              selectedVariantId={activeVariant.id}
              onSelect={setSelectedVariantId}
            />
          </div>
        )}

        <p className="mt-auto pt-2.5 text-lg font-extrabold text-[var(--rosa-texto)] sm:text-xl">
          {formatMoney(activeVariant.price)}
        </p>

        <button
          type="button"
          onClick={handleAdd}
          aria-live="polite"
          className={`mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold text-white shadow-sm transition active:scale-[0.97] ${
            justAdded
              ? "bg-[var(--menta-fuerte)]"
              : "bg-[var(--rosa-cta)] hover:bg-[var(--rosa-fuerte)]"
          }`}
        >
          {justAdded ? (
            <>
              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>¡Agregado!</span>
            </>
          ) : (
            <>
              <ShoppingCart className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Agregar</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}
