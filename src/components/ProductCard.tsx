"use client";

import { useState } from "react";
import Image from "next/image";
import { Minus, Plus, ShoppingCart } from "lucide-react";
import {
  getCategoryDisplayName,
  getFullProductTitle,
  type Product,
} from "@/data/catalog";
import { getProductImage } from "@/data/product-images";
import { formatMoney } from "@/lib/money";
import { MAX_QUANTITY, MIN_QUANTITY } from "@/lib/schema";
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
  const [quantity, setQuantity] = useState<number>(1);

  const addItem = useCartStore((s) => s.addItem);
  const showToast = useCartStore((s) => s.showToast);

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? defaultVariant;

  if (!activeVariant) return null;

  const fullTitle = getFullProductTitle(product);
  const categoryName = getCategoryDisplayName(product.category);
  const image = getProductImage(product.id, product.category);

  const handleAdd = () => {
    addItem(product.id, activeVariant.id, quantity);
    showToast(`Agregado: ${fullTitle} · ${activeVariant.label}`);
    setQuantity(1);
  };

  return (
    <article
      data-testid={`product-card-${product.id}`}
      className="sg-card flex h-full flex-col overflow-hidden border border-[var(--rosa)]/15 p-3 sm:p-4"
    >
      <div className="sg-image-well relative aspect-square w-full overflow-hidden p-2 sm:p-3">
        <div className="relative h-full w-full">
          <Image
            src={image.src}
            alt={image.alt}
            fill
            sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 24vw"
            className="object-contain"
          />
        </div>
        {product.seasonal && (
          <div className="absolute top-2 left-2">
            <SeasonalBadge />
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-1 flex-col">
        <span className="text-[11px] font-bold tracking-wide text-[var(--menta-fuerte)] uppercase">
          {categoryName}
        </span>
        <h3 className="mt-0.5 font-serif text-base leading-snug font-bold text-[var(--tinta)] sm:text-lg">
          {product.name}
          {product.seasonal ? "*" : ""}
        </h3>

        <div className="mt-2.5">
          <VariantPicker
            productId={product.id}
            productName={fullTitle}
            variants={product.variants}
            selectedVariantId={activeVariant.id}
            onSelect={setSelectedVariantId}
          />
        </div>

        <div className="mt-auto pt-3">
          <p className="text-xl font-extrabold text-[var(--rosa-texto)]">
            {formatMoney(activeVariant.price)}
          </p>

          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <div
              className="inline-flex items-center rounded-full border border-[var(--rosa)]/30 bg-[var(--crema)]"
              aria-label={`Cantidad de ${fullTitle}`}
            >
              <button
                type="button"
                aria-label={`Disminuir cantidad de ${fullTitle}`}
                onClick={() => setQuantity((q) => Math.max(MIN_QUANTITY, q - 1))}
                disabled={quantity <= MIN_QUANTITY}
                className="inline-flex h-11 w-10 items-center justify-center rounded-l-full text-[var(--tinta)] transition hover:bg-[var(--rosa-suave)] disabled:opacity-40"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="min-w-6 text-center text-sm font-extrabold text-[var(--tinta)]">
                {quantity}
              </span>
              <button
                type="button"
                aria-label={`Aumentar cantidad de ${fullTitle}`}
                onClick={() => setQuantity((q) => Math.min(MAX_QUANTITY, q + 1))}
                disabled={quantity >= MAX_QUANTITY}
                className="inline-flex h-11 w-10 items-center justify-center rounded-r-full text-[var(--tinta)] transition hover:bg-[var(--rosa-suave)] disabled:opacity-40"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--rosa-cta)] px-3.5 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-[var(--rosa-fuerte)]"
            >
              <ShoppingCart className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Agregar</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
