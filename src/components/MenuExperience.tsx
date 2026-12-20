"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  Heart,
  LayoutGrid,
  List,
  Search,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { BUSINESS } from "@/config/business";
import { SITE } from "@/data/site";
import { CATALOG } from "@/data/catalog";
import {
  FEATURED_PRODUCT_IDS,
  PROMO_FLAN_IMAGE,
} from "@/data/product-images";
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
import { HowToOrderSection } from "@/components/HowToOrderSection";
import { AboutSection } from "@/components/AboutSection";
import { ContactSection } from "@/components/ContactSection";
import { CartDrawer } from "@/components/CartDrawer";
import { CartButton } from "@/components/CartButton";
import { WhatsAppFab } from "@/components/WhatsAppFab";
import { Footer } from "@/components/Footer";
import { ReviewModal } from "@/components/ReviewModal";

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function MenuExperience() {
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>("todos");
  const [viewMode, setViewMode] = useState<"cards" | "list">("cards");
  const [searchQuery, setSearchQuery] = useState("");
  const [menuReady, setMenuReady] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const cartTriggerRef = useRef<HTMLButtonElement | null>(null);
  const cartFabRef = useRef<HTMLButtonElement | null>(null);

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

  // Diferir grid pesado hasta que el intro termine (mejor TBT / Lighthouse)
  useEffect(() => {
    let skipped = false;
    try {
      skipped =
        window.sessionStorage.getItem(SITE.intro.sessionKey) === "1" ||
        document.documentElement.classList.contains("sg-intro-skip");
    } catch {
      skipped = false;
    }
    if (skipped) {
      setMenuReady(true);
      return;
    }
    const onDone = () => setMenuReady(true);
    window.addEventListener("sg-intro-done", onDone);
    const fallback = window.setTimeout(() => setMenuReady(true), 4500);
    return () => {
      window.removeEventListener("sg-intro-done", onDone);
      window.clearTimeout(fallback);
    };
  }, []);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => clearToast(), 2800);
    return () => window.clearTimeout(timer);
  }, [toast, clearToast]);

  const filteredProducts = useMemo(() => {
    const query = normalizeText(searchQuery);
    const featuredSet = new Set<string>(FEATURED_PRODUCT_IDS);
    const featuredOrder = new Map<string, number>(
      FEATURED_PRODUCT_IDS.map((id, index) => [id, index])
    );

    let products =
      selectedCategory === "todos"
        ? CATALOG.filter((product) => featuredSet.has(product.id))
        : CATALOG.filter((product) => product.category === selectedCategory);

    if (query) {
      // Search across the entire catalog when user types on "todos" so nothing is hidden
      const pool = selectedCategory === "todos" ? CATALOG : products;
      products = pool.filter((product) =>
        normalizeText(product.name).includes(query)
      );
    } else if (selectedCategory === "todos") {
      products = [...products].sort(
        (a, b) =>
          (featuredOrder.get(a.id) ?? 99) - (featuredOrder.get(b.id) ?? 99)
      );
    } else {
      products = [...products].sort((a, b) => {
        const aScore = featuredSet.has(a.id) ? 0 : 1;
        const bScore = featuredSet.has(b.id) ? 0 : 1;
        return aScore - bScore;
      });
    }

    return products;
  }, [selectedCategory, searchQuery]);

  return (
    <div className="sg-wave-bg flex min-h-screen flex-col">
      <Intro />
      <Header cartTriggerRef={cartTriggerRef} />

      <main id="contenido-principal" tabIndex={-1} className="flex-1 pb-20">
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
                className="text-3xl font-extrabold text-[var(--tinta)]"
              >
                Nuestro Menú
              </h2>
              <p className="mt-1 text-sm font-semibold text-[var(--tinta)]/75">
                Postres con fotos reales · precios en RD$. Elige presentación y
                agrega al carrito.
              </p>
            </div>

            {/* View mode toggle */}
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

          {/* Search & Sticky Category Tabs */}
          <div className="mt-5 space-y-3">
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
            {!menuReady ? (
              <div
                className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:gap-5 md:grid-cols-3 lg:grid-cols-4"
                aria-hidden="true"
              >
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="sg-card h-72 animate-pulse border border-[var(--rosa)]/10 bg-white/70"
                  />
                ))}
              </div>
            ) : viewMode === "cards" ? (
              filteredProducts.length === 0 ? (
                <div className="sg-card p-8 text-center">
                  <p className="text-lg font-extrabold text-[var(--tinta)]">
                    {selectedCategory === "galletas" && !searchQuery
                      ? "Muy pronto, galletas recién horneadas 🍪"
                      : "No encontramos postres con ese filtro"}
                  </p>
                  <p className="mt-2 text-sm text-[var(--tinta)]/75">
                    {selectedCategory === "galletas" && !searchQuery
                      ? "Mientras tanto, prueba nuestros cheesecakes, flanes y brownies."
                      : "Prueba otra categoría o limpia la búsqueda."}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory("todos");
                      setSearchQuery("");
                    }}
                    className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--rosa-cta)] px-5 py-2 text-sm font-bold text-white"
                  >
                    Ver destacados
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
                    {filteredProducts.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                  {filteredProducts.some((p) => p.seasonal) && (
                    <p className="mt-6 text-center text-sm font-bold text-[var(--rosa-texto)]">
                      * De temporada
                    </p>
                  )}
                </>
              )
            ) : (
              <PriceListView
                selectedCategory={
                  selectedCategory === "todos" ? "cheesecakes" : selectedCategory
                }
                searchQuery={searchQuery}
                showAll={selectedCategory === "todos"}
              />
            )}
          </div>
        </section>

        <HowToOrderSection />

        <ChristmasCollection />

        <AboutSection />

        {/* Banner CTA WhatsApp (Pedidos) */}
        <section
          id="pedidos"
          aria-labelledby="cta-banner-heading"
          className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6"
        >
          <div className="relative overflow-hidden rounded-[28px] border border-[var(--rosa)]/20 bg-[var(--rosa-fondo)] p-6 sm:p-8 md:grid md:grid-cols-12 md:items-center md:gap-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-10 -left-6 h-40 w-40 rounded-full bg-[var(--menta)]/70 blur-xl"
            />
            <div className="relative z-10 text-center md:col-span-7 md:text-left">
              <h2
                id="cta-banner-heading"
                className="text-3xl font-extrabold text-[var(--teal-oscuro)] sm:text-4xl"
              >
                Postres que hacen
                <span className="mt-1 block">
                  la vida más{" "}
                  <span className="font-script text-4xl text-[var(--rosa-texto)] sm:text-5xl">
                    dulce
                  </span>{" "}
                  <Heart
                    className="inline h-5 w-5 fill-[var(--rosa)] align-middle text-[var(--rosa-texto)]"
                    aria-hidden="true"
                  />
                </span>
              </h2>

              <div className="mt-5 flex flex-wrap justify-center gap-3 md:justify-start">
                <a
                  href={buildGenericInquiryUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[var(--whatsapp-cta)] px-7 py-3 text-sm font-extrabold text-white shadow-md transition hover:brightness-95"
                >
                  <WhatsAppIcon className="h-5 w-5" />
                  Haz tu pedido por WhatsApp
                  <span aria-hidden="true">›</span>
                </a>
              </div>
            </div>

            <div className="relative z-10 mt-6 flex justify-center md:col-span-5 md:mt-0">
              <div className="relative h-52 w-52 sm:h-60 sm:w-60">
                <Image
                  src={PROMO_FLAN_IMAGE.src}
                  alt={PROMO_FLAN_IMAGE.alt}
                  fill
                  sizes="(max-width: 640px) 208px, 240px"
                  className="object-contain drop-shadow-lg"
                />
              </div>
            </div>
          </div>
        </section>

        <ContactSection />

        {BUSINESS.features.showTrustClaims && (
          <section
            aria-label="Compromisos Sweet Grace"
            className="mx-auto max-w-[1200px] px-4 py-4 sm:px-6"
          >
            <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4 rounded-2xl border border-[var(--rosa)]/20 bg-white/95 px-6 py-5 text-sm font-bold text-[var(--tinta)] shadow-sm">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck
                  className="h-5 w-5 text-[var(--menta-fuerte)]"
                  aria-hidden="true"
                />
                Compra Segura
              </span>
              <span
                className="hidden h-5 w-px bg-[var(--rosa)]/30 sm:block"
                aria-hidden="true"
              />
              <span className="inline-flex items-center gap-2">
                <Truck
                  className="h-5 w-5 text-[var(--rosa-texto)]"
                  aria-hidden="true"
                />
                Entrega Rápida
              </span>
              <span
                className="hidden h-5 w-px bg-[var(--rosa)]/30 sm:block"
                aria-hidden="true"
              />
              <span className="inline-flex items-center gap-2">
                <Heart
                  className="h-5 w-5 fill-[var(--rosa)] text-[var(--rosa-texto)]"
                  aria-hidden="true"
                />
                Hecho con Amor
              </span>
            </div>
          </section>
        )}
      </main>

      <Footer onOpenReview={() => setReviewOpen(true)} />

      <CartDrawer
        returnFocusRef={cartFabRef}
        onOpenReview={() => setReviewOpen(true)}
      />
      <CartButton ref={cartFabRef} />
      <WhatsAppFab />

      <ReviewModal open={reviewOpen} onClose={() => setReviewOpen(false)} />

      {/* Accessible live toast */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed right-4 bottom-4 left-4 z-[70] flex justify-center sm:top-4 sm:bottom-auto sm:left-auto"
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
