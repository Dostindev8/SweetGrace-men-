"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Heart, LayoutGrid, List, Search } from "lucide-react";
import { BUSINESS } from "@/config/business";
import { CATALOG } from "@/data/catalog";
import { buildGenericInquiryUrl } from "@/lib/whatsapp";
import { CART_STORAGE_KEY, useCartStore } from "@/store/cart";
import { WhatsAppIcon } from "@/components/BrandIcons";
import { Intro } from "@/components/Intro";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { CategoryTabs, type CategoryFilter } from "@/components/CategoryTabs";
import { ProductCard } from "@/components/ProductCard";
import { PriceListView } from "@/components/PriceListView";
import { ChristmasCollection } from "@/components/ChristmasCollection";
import { CartDrawer } from "@/components/CartDrawer";
import { CartButton } from "@/components/CartButton";
import { WhatsAppFab } from "@/components/WhatsAppFab";
import { Footer } from "@/components/Footer";

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function MenuExperience() {
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>("all");
  const [viewMode, setViewMode] = useState<"cards" | "list">("cards");
  const [searchQuery, setSearchQuery] = useState("");
  const cartTriggerRef = useRef<HTMLButtonElement | null>(null);

  const hydrate = useCartStore((s) => s.hydrate);
  const toast = useCartStore((s) => s.toast);
  const clearToast = useCartStore((s) => s.clearToast);

  // Hydrate persisted cart and sync across browser tabs
  useEffect(() => {
    hydrate();

    const handleStorage = (event: StorageEvent) => {
      if (event.key === CART_STORAGE_KEY) {
        hydrate();
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [hydrate]);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => clearToast(), 2800);
    return () => window.clearTimeout(timer);
  }, [toast, clearToast]);

  const filteredProducts = useMemo(() => {
    const query = normalizeText(searchQuery);
    return CATALOG.filter((product) => {
      if (
        selectedCategory !== "all" &&
        product.category !== selectedCategory
      ) {
        return false;
      }
      if (!query) return true;
      return normalizeText(product.name).includes(query);
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div className="sg-wave-bg min-h-screen flex flex-col">
      <Intro />
      <Header cartTriggerRef={cartTriggerRef} />

      <main id="contenido-principal" className="flex-1 pb-20">
        <Hero />

        {/* Menu Section */}
        <section
          id="menu"
          aria-labelledby="menu-heading"
          className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6"
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h2
                id="menu-heading"
                className="font-serif text-3xl font-bold text-[var(--tinta)]"
              >
                Nuestro Menú
              </h2>
              <p className="mt-1 text-sm font-semibold text-[var(--tinta)]/75">
                Todos los precios en pesos dominicanos (RD$). Elige presentación
                y cantidad.
              </p>
            </div>

            {/* View mode toggle + search */}
            <div className="flex flex-wrap items-center gap-2">
              <div
                className="inline-flex rounded-full border border-[var(--rosa)]/30 bg-white p-1"
                role="group"
                aria-label="Cambiar vista del menú"
              >
                <button
                  type="button"
                  onClick={() => setViewMode("cards")}
                  aria-pressed={viewMode === "cards"}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    viewMode === "cards"
                      ? "bg-[var(--rosa-cta)] text-white"
                      : "text-[var(--tinta)] hover:bg-[var(--rosa-suave)]"
                  }`}
                >
                  <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                  Tarjetas
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  aria-pressed={viewMode === "list"}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    viewMode === "list"
                      ? "bg-[var(--rosa-cta)] text-white"
                      : "text-[var(--tinta)] hover:bg-[var(--rosa-suave)]"
                  }`}
                >
                  <List className="h-4 w-4" aria-hidden="true" />
                  Lista de Precios
                </button>
              </div>
            </div>
          </div>

          {/* Search & Category Tabs */}
          <div className="mt-5 space-y-4">
            <div className="relative max-w-sm">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--tinta)]/50"
                aria-hidden="true"
              />
              <label htmlFor="menu-search" className="sr-only">
                Buscar postre por nombre
              </label>
              <input
                id="menu-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar postre (ej. Oreo, Carrot, Flan)..."
                className="min-h-[44px] w-full rounded-full border border-[var(--rosa)]/30 bg-white pr-4 pl-10 text-sm text-[var(--tinta)] placeholder:text-[var(--tinta)]/50"
              />
            </div>

            <CategoryTabs
              selected={selectedCategory}
              onSelect={setSelectedCategory}
            />
          </div>

          {/* Content: Cards or Price List */}
          <div className="mt-7">
            {viewMode === "cards" ? (
              filteredProducts.length === 0 ? (
                <div className="sg-card p-8 text-center">
                  <p className="font-serif text-lg font-bold text-[var(--tinta)]">
                    No encontramos postres con ese filtro
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory("all");
                      setSearchQuery("");
                    }}
                    className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--rosa-cta)] px-5 py-2 text-sm font-bold text-white"
                  >
                    Ver todos los postres
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
                    {filteredProducts.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                  <p className="mt-6 text-center text-sm font-bold text-[var(--rosa-texto)]">
                    * De temporada
                  </p>
                </>
              )
            ) : (
              <PriceListView
                selectedCategory={selectedCategory}
                searchQuery={searchQuery}
              />
            )}
          </div>
        </section>

        {/* Christmas Collection (Section 5) */}
        <ChristmasCollection />

        {/* Banner CTA WhatsApp (Pedidos) */}
        <section
          id="pedidos"
          aria-labelledby="cta-banner-heading"
          className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6"
        >
          <div className="sg-card grid grid-cols-1 items-center gap-6 overflow-hidden border border-[var(--rosa)]/20 bg-gradient-to-r from-[var(--rosa-suave)]/80 via-white to-[var(--menta)]/50 p-6 sm:p-8 md:grid-cols-12">
            <div className="text-center md:col-span-7 md:text-left">
              <h2
                id="cta-banner-heading"
                className="font-serif text-3xl font-bold text-[var(--tinta)] sm:text-4xl"
              >
                Postres que hacen la vida más{" "}
                <span className="font-script text-4xl text-[var(--rosa-texto)] sm:text-5xl">
                  dulce
                </span>
              </h2>
              <p className="mt-2 text-sm font-semibold text-[var(--tinta)]/80">
                Arma tu pedido desde el menú o escríbenos directamente para
                coordinar tu entrega.
              </p>

              <div className="mt-5 flex flex-wrap justify-center gap-3 md:justify-start">
                <a
                  href={buildGenericInquiryUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[var(--whatsapp-cta)] px-7 py-3 text-sm font-extrabold text-white shadow-md transition hover:brightness-95"
                >
                  <WhatsAppIcon className="h-5 w-5" />
                  Haz tu pedido por WhatsApp
                </a>
              </div>
            </div>

            <div className="flex justify-center md:col-span-5">
              <div className="relative h-48 w-48 sm:h-56 sm:w-56">
                <Image
                  src="/images/products/flanes.svg"
                  alt="Flan artesanal de Sweet Grace"
                  fill
                  sizes="(max-width: 640px) 192px, 224px"
                  className="object-contain"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Trust strip: ONLY "Hecho con Amor" unless showTrustClaims is true */}
        <section
          aria-label="Sello artesanal"
          className="mx-auto max-w-[1200px] px-4 py-4 sm:px-6"
        >
          <div className="flex flex-wrap items-center justify-center gap-6 rounded-2xl border border-[var(--rosa)]/20 bg-white/90 px-6 py-4 text-sm font-bold text-[var(--tinta)] shadow-sm">
            {BUSINESS.features.showTrustClaims && (
              <>
                <span>Compra Segura</span>
                <span>Entrega Rápida</span>
              </>
            )}
            <span className="inline-flex items-center gap-2">
              <Heart
                className="h-5 w-5 fill-[var(--rosa)] text-[var(--rosa-texto)]"
                aria-hidden="true"
              />
              Hecho con Amor
            </span>
          </div>
        </section>
      </main>

      <Footer />

      <CartDrawer returnFocusRef={cartTriggerRef} />
      <CartButton />
      <WhatsAppFab />

      {/* Accessible live toast */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed top-20 right-4 left-4 z-50 flex justify-center sm:left-auto"
      >
        {toast && (
          <div className="pointer-events-auto rounded-full bg-[var(--tinta)] px-5 py-2.5 text-xs font-bold text-white shadow-lg sm:text-sm">
            {toast.text}
          </div>
        )}
      </div>
    </div>
  );
}
