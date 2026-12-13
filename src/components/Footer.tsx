"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ChefHat,
  Home,
  Mail,
  Package,
  Phone,
  ShoppingBasket,
} from "lucide-react";
import { SITE, SOCIAL_LINKS } from "@/data/site";
import { HERO_IMAGE } from "@/data/product-images";
import { InstagramIcon, WhatsAppIcon } from "@/components/BrandIcons";
import { buildGenericInquiryUrl } from "@/lib/whatsapp";
import {
  WelcomeModal,
  openWelcomeFallback,
} from "@/components/WelcomeModal";

const QUICK_LINKS = [
  { href: "#inicio", label: "Inicio", Icon: Home },
  { href: "#menu", label: "Menú", Icon: ShoppingBasket },
  { href: "#pedidos", label: "Pedidos", Icon: Package },
  { href: "#contacto", label: "Contacto", Icon: Phone },
] as const;

export function Footer() {
  const [welcomeOpen, setWelcomeOpen] = useState(false);

  const openWelcome = () => {
    try {
      setWelcomeOpen(true);
    } catch {
      openWelcomeFallback();
    }
  };

  return (
    <footer id="pie" className="mt-8 overflow-hidden">
      <div className="relative bg-gradient-to-br from-[#FFE4EE] via-[#FFF7FA] to-[#E8F8F2]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 left-0 h-40 w-40 rounded-full bg-[var(--rosa-suave)]/80 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-10 bottom-0 h-48 w-48 rounded-full bg-[var(--menta)]/50 blur-2xl"
        />

        <div className="relative mx-auto grid max-w-[1200px] gap-8 px-4 py-10 sm:px-6 md:grid-cols-12 md:items-start">
          <div className="flex flex-col items-center gap-3 text-center md:col-span-3 md:items-start md:text-left">
            <button
              type="button"
              onClick={openWelcome}
              aria-label="Abrir mensaje de bienvenida de Sweet Grace"
              className="inline-flex cursor-pointer items-center justify-center rounded-full border-[3px] border-[var(--rosa)] bg-white p-1 shadow-[0_8px_20px_rgba(234,118,157,0.28)] transition hover:scale-[1.03] hover:shadow-[0_10px_24px_rgba(234,118,157,0.36)] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--rosa-fuerte)]"
            >
              <span className="relative block h-[72px] w-[72px] md:h-24 md:w-24">
                <Image
                  src={SITE.intro.emblemSrc}
                  alt="Logo de Sweet Grace, postres hechos para endulzar momentos"
                  fill
                  quality={95}
                  sizes="(max-width: 768px) 72px, 96px"
                  className="object-contain"
                />
              </span>
            </button>
            <p className="text-sm font-bold text-[var(--tinta)]">{SITE.name}</p>
            <p className="text-xs font-semibold tracking-wide text-[var(--tinta)]/65 uppercase">
              {SITE.tagline}
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full bg-[var(--rosa-cta)] px-4 py-2 text-xs font-extrabold tracking-wider text-white uppercase md:mx-0">
              <ChefHat className="h-4 w-4" aria-hidden="true" />
              Navegación
            </p>
            <ul className="flex flex-wrap items-center justify-center gap-2 md:flex-col md:items-start">
              {QUICK_LINKS.map(({ href, label, Icon }) => (
                <li key={href}>
                  <a
                    href={href}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white/80 px-3 text-sm font-bold text-[var(--tinta)] shadow-sm transition hover:bg-white hover:text-[var(--rosa-texto)]"
                  >
                    <Icon
                      className="h-4 w-4 text-[var(--rosa-texto)]"
                      aria-hidden="true"
                    />
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3" id="contacto-footer">
            <p className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full bg-[var(--rosa-cta)] px-4 py-2 text-xs font-extrabold tracking-wider text-white uppercase md:mx-0">
              <WhatsAppIcon className="h-4 w-4" />
              Contacto
            </p>
            <div className="flex flex-col items-center gap-2 md:items-start">
              <a
                href={buildGenericInquiryUrl()}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`WhatsApp ${SITE.whatsappDisplay}`}
                className="inline-flex min-h-[44px] w-full max-w-xs items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-[var(--tinta)] shadow-sm transition hover:shadow-md"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0 text-[var(--rosa-texto)]" />
                <span className="truncate">{SITE.whatsappDisplay}</span>
              </a>
              <a
                href={`mailto:${SITE.email}`}
                aria-label={`Correo ${SITE.email}`}
                className="inline-flex min-h-[44px] w-full max-w-xs items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-[var(--tinta)] shadow-sm transition hover:shadow-md"
              >
                <Mail
                  className="h-4 w-4 shrink-0 text-[var(--rosa-texto)]"
                  aria-hidden="true"
                />
                <span className="truncate">{SITE.email}</span>
              </a>
            </div>

            <div className="mt-4 flex items-center justify-center gap-2 md:justify-start">
              {SOCIAL_LINKS.instagram ? (
                <a
                  href={SOCIAL_LINKS.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Instagram @${SITE.instagramHandle}`}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--rosa-cta)] text-white shadow-sm transition hover:bg-[var(--rosa-fuerte)]"
                >
                  <InstagramIcon className="h-5 w-5" />
                </a>
              ) : null}
            </div>
          </div>

          <div className="hidden justify-center lg:col-span-3 lg:flex">
            <div className="relative h-44 w-44 xl:h-52 xl:w-52">
              <Image
                src={HERO_IMAGE.src}
                alt={HERO_IMAGE.alt}
                fill
                sizes="208px"
                className="object-contain drop-shadow-[0_12px_24px_rgba(234,118,157,0.3)]"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-[var(--rosa-footer)] text-white">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-4 px-4 py-5 sm:px-6 md:flex-row">
          <p className="flex flex-wrap items-center justify-center gap-3 text-sm font-semibold">
            <span>Un servicio creado por</span>
            <a
              href={SITE.logicCodeSpot.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Visitar Logic Code Spot Software Solutions"
              className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 transition hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span className="relative inline-block h-11 w-[3.25rem]">
                <Image
                  src={SITE.logicCodeSpot.logoFallback}
                  alt="Logic Code Spot"
                  fill
                  sizes="52px"
                  className="object-contain"
                />
              </span>
              <span className="font-extrabold">{SITE.logicCodeSpot.name}</span>
            </a>
          </p>
          <p className="text-center text-xs font-semibold opacity-90">
            © 2026 {SITE.name}. Todos los derechos reservados.
          </p>
        </div>
      </div>

      <WelcomeModal open={welcomeOpen} onClose={() => setWelcomeOpen(false)} />
    </footer>
  );
}
