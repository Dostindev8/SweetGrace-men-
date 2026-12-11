"use client";

import { Gift, ShoppingCart, Sparkles } from "lucide-react";
import { BUSINESS } from "@/config/business";
import {
  CHRISTMAS_COLLECTION,
  getFullProductTitle,
  getProductById,
} from "@/data/catalog";
import { formatMoney } from "@/lib/money";
import { buildProductInquiryUrl } from "@/lib/whatsapp";
import { useCartStore } from "@/store/cart";
import { WhatsAppIcon } from "@/components/BrandIcons";

export function ChristmasCollection() {
  const addItem = useCartStore((s) => s.addItem);
  const showToast = useCartStore((s) => s.showToast);

  if (!BUSINESS.features.showChristmasCollection) {
    return null;
  }

  const pricedProducts = CHRISTMAS_COLLECTION.pricedProductIds
    .map((id) => getProductById(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <section
      id="navidad"
      aria-labelledby="christmas-heading"
      className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6"
    >
      <div className="sg-card overflow-hidden border border-[var(--rosa)]/25 bg-gradient-to-br from-[#FFF5F7] via-white to-[#F2FBF6] p-5 sm:p-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--rosa-cta)] px-4 py-1.5 text-xs font-extrabold tracking-wide text-white uppercase">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {CHRISTMAS_COLLECTION.badge}
          </span>

          <h2
            id="christmas-heading"
            className="mt-3 font-serif text-2xl font-bold text-[var(--tinta)] sm:text-3xl"
          >
            {CHRISTMAS_COLLECTION.title}
          </h2>
          <p className="mt-1 font-script text-2xl text-[var(--rosa-texto)] sm:text-3xl">
            {CHRISTMAS_COLLECTION.subtitle}
          </p>
        </div>

        {/* Priced seasonal favorites linkable to cart */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {pricedProducts.map((product) => {
            const firstVariant = product.variants[0];
            if (!firstVariant) return null;
            const fullTitle = getFullProductTitle(product);

            return (
              <div
                key={product.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--rosa)]/20 bg-white p-4 shadow-sm"
              >
                <div>
                  <h3 className="font-serif text-base font-bold text-[var(--tinta)]">
                    {product.name}
                    {product.seasonal ? "*" : ""}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-[var(--tinta)]/70">
                    Desde {firstVariant.label} ·{" "}
                    <span className="font-extrabold text-[var(--rosa-texto)]">
                      {formatMoney(firstVariant.price)}
                    </span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    addItem(product.id, firstVariant.id, 1);
                    showToast(
                      `Agregado: ${fullTitle} · ${firstVariant.label}`
                    );
                  }}
                  className="mt-3 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[var(--rosa-cta)] px-4 py-2 text-xs font-bold text-white transition hover:bg-[var(--rosa-fuerte)]"
                >
                  <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                  Agregar ({firstVariant.label})
                </button>
              </div>
            );
          })}
        </div>

        {/* Unpriced informational items (NO cart, ONLY WhatsApp inquiry) */}
        <div className="mt-6 border-t border-[var(--rosa)]/20 pt-6">
          <p className="mb-3 flex items-center gap-2 text-sm font-extrabold text-[var(--tinta)]">
            <Gift className="h-4 w-4 text-[var(--rosa-texto)]" aria-hidden="true" />
            Especiales navideños bajo consulta
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {CHRISTMAS_COLLECTION.inquiryOnlyItems.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--menta-fuerte)]/30 bg-[var(--menta)]/20 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <h3 className="font-serif text-base font-bold text-[var(--tinta)]">
                    {item.name}
                  </h3>
                  <p className="text-xs font-semibold text-[var(--tinta)]/75">
                    Edición navideña · Precio y disponibilidad por consulta
                  </p>
                </div>

                <a
                  href={buildProductInquiryUrl(item.name)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--whatsapp-cta)] px-4 py-2 text-xs font-bold text-white transition hover:brightness-95"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  Consultar por WhatsApp
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
