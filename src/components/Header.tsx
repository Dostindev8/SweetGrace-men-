"use client";

import { useState } from "react";
import Image from "next/image";
import { Menu, ShoppingCart, X } from "lucide-react";
import { BUSINESS } from "@/config/business";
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
    <header className="sticky top-0 z-40 border-b border-[var(--rosa)]/20 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-4 sm:h-20 sm:px-6">
        {/* Left: Mobile hamburger or Desktop Nav */}
        <div className="flex flex-1 items-center">
          <button
            type="button"
            aria-label={mobileMenuOpen ? "Cerrar menú de navegación" : "Abrir menú de navegación"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--rosa)]/25 bg-[var(--rosa-suave)]/60 text-[var(--tinta)] transition hover:bg-[var(--rosa-suave)] md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>

          <nav aria-label="Navegación principal" className="hidden md:flex md:items-center md:gap-2">
            {NAV_LINKS.map((link) => {
              const isHome = link.href === "#inicio";
              return (
                <a
                  key={link.href}
                  href={link.href}
                  className={`inline-flex min-h-[44px] items-center rounded-full px-4 py-2 text-sm font-bold transition ${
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

        {/* Center: Logo */}
        <a
          href="#inicio"
          aria-label={`${BUSINESS.name} — Inicio`}
          className="relative flex h-16 w-44 shrink-0 items-center justify-center sm:h-20 sm:w-56"
        >
          <Image
            src="/brand/logo.png"
            alt={`${BUSINESS.name} — ${BUSINESS.tagline}`}
            fill
            priority
            sizes="(max-width: 640px) 176px, 224px"
            className="object-contain scale-125 mix-blend-multiply"
          />
        </a>

        {/* Right: Cart button */}
        <div className="flex flex-1 items-center justify-end">
          <button
            ref={cartTriggerRef}
            type="button"
            onClick={openDrawer}
            aria-label={`Abrir carrito (${count} ${count === 1 ? "producto" : "productos"})`}
            className="relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-full border border-[var(--rosa)]/30 bg-[var(--rosa-suave)]/70 px-3.5 py-2 text-sm font-bold text-[var(--tinta)] transition hover:bg-[var(--rosa-suave)]"
          >
            <ShoppingCart className="h-5 w-5 text-[var(--rosa-texto)]" aria-hidden="true" />
            <span className="hidden sm:inline">Carrito</span>
            <span
              aria-live="polite"
              data-testid="header-cart-count"
              key={count}
              className="sg-badge-pop inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[var(--rosa-cta)] px-1.5 text-xs font-extrabold text-white"
            >
              {count}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Navegación móvil"
          className="border-t border-[var(--rosa)]/15 bg-white px-4 py-3 md:hidden"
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
