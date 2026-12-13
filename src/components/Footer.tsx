import Image from "next/image";
import {
  ChefHat,
  Home,
  Mail,
  Package,
  Phone,
  ShoppingBasket,
} from "lucide-react";
import { SITE } from "@/data/site";
import { HERO_IMAGE } from "@/data/product-images";
import { InstagramIcon, WhatsAppIcon } from "@/components/BrandIcons";
import { buildGenericInquiryUrl } from "@/lib/whatsapp";

const QUICK_LINKS = [
  { href: "#inicio", label: "Inicio", Icon: Home },
  { href: "#menu", label: "Menú", Icon: ShoppingBasket },
  { href: "#pedidos", label: "Pedidos", Icon: Package },
  { href: "#contacto", label: "Contacto", Icon: Phone },
] as const;

export function Footer() {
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
          {/* Brand */}
          <div className="flex flex-col items-center gap-3 text-center md:col-span-3 md:items-start md:text-left">
            <div className="relative h-24 w-24 sm:h-28 sm:w-28">
              <Image
                src={SITE.brand.logoPng}
                alt={`${SITE.name} logo`}
                fill
                quality={95}
                sizes="112px"
                className="object-contain drop-shadow-[0_4px_10px_rgba(234,118,157,0.25)]"
              />
            </div>
            <p className="text-sm font-bold text-[var(--tinta)]">
              {SITE.name} • Postres que endulzan momentos ♡
            </p>
            <p className="text-xs font-semibold tracking-wide text-[var(--tinta)]/65 uppercase">
              {SITE.tagline}
            </p>
          </div>

          {/* Navigation */}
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

          {/* Contact */}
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
              <a
                href={SITE.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Instagram @${SITE.instagramHandle}`}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--rosa-cta)] text-white shadow-sm transition hover:bg-[var(--rosa-fuerte)]"
              >
                <InstagramIcon className="h-5 w-5" />
              </a>
              <span
                aria-disabled="true"
                title="Enlace de Facebook pendiente de confirmación"
                className="inline-flex h-11 w-11 cursor-not-allowed items-center justify-center rounded-full bg-[var(--rosa)]/35 text-white opacity-55"
              >
                <span className="sr-only">Facebook (próximamente)</span>
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5 fill-current"
                  aria-hidden="true"
                >
                  <path d="M14 8h2.5V5.5H14c-1.9 0-3.5 1.6-3.5 3.5v2H8.5V14H10.5v6h3v-6H16l.5-3h-3V9c0-.6.4-1 1-1Z" />
                </svg>
              </span>
              <span
                aria-disabled="true"
                title="Enlace de TikTok pendiente de confirmación"
                className="inline-flex h-11 w-11 cursor-not-allowed items-center justify-center rounded-full bg-[var(--rosa)]/35 text-white opacity-55"
              >
                <span className="sr-only">TikTok (próximamente)</span>
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5 fill-current"
                  aria-hidden="true"
                >
                  <path d="M16.5 4c.5 1.8 1.8 3.2 3.5 3.7v2.4c-1.2-.1-2.3-.5-3.3-1.1v5.5c0 3.1-2.5 5.6-5.6 5.6S5.5 17.6 5.5 14.5 8 8.9 11.1 8.9c.3 0 .6 0 .9.1v2.5c-.3-.1-.6-.1-.9-.1-1.7 0-3.1 1.4-3.1 3.1s1.4 3.1 3.1 3.1 3.1-1.4 3.1-3.1V4h2.3Z" />
                </svg>
              </span>
            </div>
          </div>

          {/* Showcase — desktop */}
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
    </footer>
  );
}
