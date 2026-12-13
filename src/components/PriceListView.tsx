"use client";

import { Plus } from "lucide-react";
import {
  CATEGORIES,
  getFullProductTitle,
  getProductsByCategory,
  type CategoryId,
} from "@/data/catalog";
import { formatMoney } from "@/lib/money";
import { useCartStore } from "@/store/cart";

type PriceListViewProps = {
  selectedCategory: CategoryId;
  searchQuery: string;
  /** When true (Todos), render every catalog category */
  showAll?: boolean;
};

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function PriceListView({
  selectedCategory,
  searchQuery,
  showAll = false,
}: PriceListViewProps) {
  const addItem = useCartStore((s) => s.addItem);
  const showToast = useCartStore((s) => s.showToast);

  const normalizedQuery = normalizeText(searchQuery);
  const visibleCategories = showAll
    ? CATEGORIES
    : CATEGORIES.filter((c) => c.id === selectedCategory);

  return (
    <div className="space-y-6">
      <div className="text-center">
        <span className="inline-block rounded-full bg-[var(--menta)] px-6 py-2 font-serif text-lg font-bold text-[var(--tinta)] shadow-sm sm:text-xl">
          Lista de Precios · RD$
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {visibleCategories.map((category) => {
          const products = getProductsByCategory(category.id).filter((p) => {
            if (!normalizedQuery) return true;
            return normalizeText(p.name).includes(normalizedQuery);
          });

          if (products.length === 0) return null;

          const headerBg =
            category.accent === "rosa"
              ? "bg-[var(--rosa-cta)] text-white"
              : "bg-[var(--menta-fuerte)] text-white";

          return (
            <section
              key={category.id}
              aria-label={`Lista de precios ${category.name}`}
              className="sg-card overflow-hidden border border-[var(--rosa)]/20"
            >
              <div className={`px-4 py-3 ${headerBg}`}>
                <h3 className="font-serif text-lg font-bold tracking-wide uppercase">
                  {category.name}
                </h3>
              </div>

              {/* Desktop / Tablet Table with internal scroll safeguard */}
              <div className="hidden overflow-x-auto sm:block">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="bg-[var(--menta)]/35 text-[var(--tinta)]">
                      <th className="px-4 py-2.5 font-extrabold">Producto</th>
                      {category.columns.map((col) => (
                        <th
                          key={col}
                          className="px-3 py-2.5 text-center font-extrabold"
                        >
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--rosa)]/15">
                    {products.map((product) => {
                      const fullTitle = getFullProductTitle(product);
                      return (
                        <tr
                          key={product.id}
                          className="transition hover:bg-[var(--rosa-suave)]/35"
                        >
                          <td className="px-4 py-3 font-bold text-[var(--tinta)]">
                            {product.name}
                            {product.seasonal ? (
                              <span
                                className="ml-1 font-extrabold text-[var(--rosa-texto)]"
                                title="De temporada"
                              >
                                *
                              </span>
                            ) : null}
                          </td>
                          {category.columns.map((col) => {
                            const variant = product.variants.find(
                              (v) => v.label === col
                            );
                            if (!variant) {
                              return (
                                <td
                                  key={col}
                                  className="px-3 py-3 text-center text-[var(--tinta)]/40"
                                >
                                  —
                                </td>
                              );
                            }
                            return (
                              <td key={col} className="px-2 py-2.5 text-center">
                                <button
                                  type="button"
                                  onClick={() => {
                                    addItem(product.id, variant.id, 1);
                                    showToast(
                                      `Agregado: ${fullTitle} · ${variant.label}`
                                    );
                                  }}
                                  aria-label={`Agregar ${fullTitle} ${variant.label} por ${formatMoney(variant.price)}`}
                                  className="inline-flex min-h-[40px] flex-col items-center justify-center rounded-xl border border-[var(--rosa)]/30 bg-white px-2.5 py-1.5 text-xs font-extrabold text-[var(--tinta)] transition hover:border-[var(--rosa-cta)] hover:bg-[var(--rosa-suave)]"
                                >
                                  <span>{formatMoney(variant.price)}</span>
                                  <span className="mt-0.5 inline-flex items-center gap-0.5 text-[11px] font-bold text-[var(--rosa-texto)]">
                                    <Plus className="h-3 w-3" aria-hidden="true" />
                                    Agregar
                                  </span>
                                </button>
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Stacked Cards (zero horizontal overflow) */}
              <ul className="divide-y divide-[var(--rosa)]/15 sm:hidden">
                {products.map((product) => {
                  const fullTitle = getFullProductTitle(product);
                  return (
                    <li key={product.id} className="p-4">
                      <p className="font-bold text-[var(--tinta)]">
                        {product.name}
                        {product.seasonal ? (
                          <span className="ml-1 text-[var(--rosa-texto)]">*</span>
                        ) : null}
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {product.variants.map((variant) => (
                          <button
                            key={variant.id}
                            type="button"
                            onClick={() => {
                              addItem(product.id, variant.id, 1);
                              showToast(
                                `Agregado: ${fullTitle} · ${variant.label}`
                              );
                            }}
                            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--rosa)]/35 bg-[var(--rosa-suave)]/40 px-3.5 py-2 text-xs font-bold text-[var(--tinta)] transition hover:bg-[var(--rosa-suave)]"
                          >
                            <span>{variant.label}</span>
                            <span className="font-extrabold text-[var(--rosa-texto)]">
                              {formatMoney(variant.price)}
                            </span>
                            <Plus
                              className="h-3.5 w-3.5 text-[var(--rosa-texto)]"
                              aria-hidden="true"
                            />
                          </button>
                        ))}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>

      <p className="text-center text-sm font-bold text-[var(--rosa-texto)]">
        * De temporada
      </p>
    </div>
  );
}
