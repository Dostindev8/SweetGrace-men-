"use client";

import { useState } from "react";
import Image from "next/image";
import { Menu, ShoppingCart, X } from "lucide-react";
import { SITE } from "@/data/site";
import { calculateCartCount } from "@/lib/cart";
import { useCartStore } from "@/store/cart";

const NAV_LINKS = [
  { href: "#inicio", label: "Inicio" },
  { href: "#menu", label: "Menú" },
  { href: "#pedidos", label: "Pedidos" },
  { href: "#contacto", label: "Contacto" },
] as const;

type HeaderProps = {
  cartTriggerRef: React.RefObject<HTMLButtonElement | null>;
};

export function Header({ cartTriggerRef }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const items = useCartStore((s) => s.items);
  const hydrated = useCartStore((s) => s.hydrated);
  const openDrawer = useCartStore((s) => s.openDrawer);

  const count = hydrated ? calculateCartCount(items) : 0;

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--rosa)]/15 bg-[var(--fondo-pagina)]/90 backdrop-blur-md">
      <div className="mx-auto flex h-[4.25rem] max-w-[1200px] items-center gap-2 px-3 sm:h-20 sm:gap-3 sm:px-6">
        <a
          href="#inicio"
          aria-label={`${SITE.name} — Inicio`}
          className="relative h-14 w-14 shrink-0 sm:h-[4.25rem] sm:w-[4.25rem]"
        >
          <Image
            src={SITE.intro.emblemSrc}
            alt={`${SITE.name} — ${SITE.tagline}`}
            fill
            priority
            quality={95}
            sizes="(max-width: 640px) 56px, 68px"
            className="object-contain drop-shadow-[0_4px_12px_rgba(234,118,157,0.25)]"
          />
        </a>

        <div className="hidden min-w-0 flex-1 justify-center md:flex">
          <nav
            aria-label="Navegación principal"
            className="inline-flex items-center gap-1 rounded-full border border-white/70 bg-white/75 p-1 shadow-sm backdrop-blur-sm"
          >
            {NAV_LINKS.map((link) => {
              const isHome = link.href === "#inicio";
              return (
                <a
                  key={link.href}
                  href={link.href}
                  className={`inline-flex min-h-[40px] items-center rounded-full px-4 py-2 text-sm font-bold transition ${
                    isHome
                      ? "bg-[var(--rosa-cta)] text-white shadow-sm"
                      : "text-[var(--tinta)] hover:bg-[var(--rosa-suave)] hover:text-[var(--rosa-texto)]"
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            aria-label={
              mobileMenuOpen
                ? "Cerrar menú de navegación"
                : "Abrir menú de navegación"
            }
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--rosa)]/25 bg-white text-[var(--tinta)] transition hover:bg-[var(--rosa-suave)] md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>

          <button
            ref={cartTriggerRef}
            type="button"
            onClick={openDrawer}
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--rosa-cta)] text-white shadow-sm transition hover:bg-[var(--rosa-fuerte)] sm:h-12 sm:w-12"
          >
            <ShoppingCart className="h-5 w-5" aria-hidden="true" />
            <span className="sr-only">
              Abrir carrito, {count} {count === 1 ? "producto" : "productos"}
            </span>
            <span
              aria-live="polite"
              data-testid="header-cart-count"
              key={count}
              className="sg-badge-pop absolute -top-1 -right-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-[10px] font-extrabold text-[var(--rosa-texto)] shadow"
            >
              {count}
            </span>
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Navegación móvil"
          className="border-t border-[var(--rosa)]/15 bg-white/95 px-4 py-3 md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[44px] items-center rounded-xl px-4 py-2 text-base font-bold text-[var(--tinta)] transition hover:bg-[var(--rosa-suave)] hover:text-[var(--rosa-texto)]"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
