import Image from "next/image";
import { Mail } from "lucide-react";
import { SITE } from "@/data/site";
import { InstagramIcon, WhatsAppIcon } from "@/components/BrandIcons";
import { buildGenericInquiryUrl } from "@/lib/whatsapp";

const QUICK_LINKS = [
  { href: "#inicio", label: "Inicio" },
  { href: "#menu", label: "Menú" },
  { href: "#pedidos", label: "Pedidos" },
  { href: "#contacto", label: "Contacto" },
] as const;

export function Footer() {
  return (
    <footer id="pie" className="mt-8 bg-[var(--rosa-footer)] text-white">
      <div className="mx-auto grid max-w-[1200px] gap-8 px-4 py-10 sm:px-6 md:grid-cols-12">
        <div className="flex flex-col items-center gap-3 text-center md:col-span-4 md:items-start md:text-left">
          <div className="relative h-20 w-20">
            <Image
              src={SITE.brand.logoPng}
              alt={`${SITE.name} logo`}
              fill
              quality={95}
              sizes="80px"
              className="object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.15)]"
            />
          </div>
          <p className="font-serif text-base font-bold sm:text-lg">
            {SITE.name} • Postres que endulzan momentos ♡
          </p>
        </div>

        <div className="md:col-span-3">
          <p className="mb-2 text-center text-xs font-extrabold tracking-wider uppercase opacity-90 md:text-left">
            Navegación
          </p>
          <ul className="flex flex-wrap items-center justify-center gap-2 md:flex-col md:items-start">
            {QUICK_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="inline-flex min-h-[40px] items-center rounded-full px-3 text-sm font-bold transition hover:bg-white/15"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-5">
          <p className="mb-2 text-center text-xs font-extrabold tracking-wider uppercase opacity-90 md:text-left">
            Contacto
          </p>
          <div className="flex flex-col items-center gap-2 md:items-start">
            <a
              href={buildGenericInquiryUrl()}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`WhatsApp ${SITE.whatsappDisplay}`}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-bold transition hover:bg-white/25"
            >
              <WhatsAppIcon className="h-4 w-4" />
              {SITE.whatsappDisplay}
            </a>
            <a
              href={`mailto:${SITE.email}`}
              aria-label={`Correo ${SITE.email}`}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-bold transition hover:bg-white/25"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              {SITE.email}
            </a>
          </div>

          <div className="mt-4 flex items-center justify-center gap-2 md:justify-start">
            <a
              href={SITE.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Instagram @${SITE.instagramHandle}`}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 transition hover:bg-white/25"
            >
              <InstagramIcon className="h-5 w-5" />
            </a>
            <span
              aria-disabled="true"
              title="Enlace de Facebook pendiente de confirmación"
              className="inline-flex h-11 w-11 cursor-not-allowed items-center justify-center rounded-full bg-white/10 opacity-45"
            >
              <span className="sr-only">Facebook (próximamente)</span>
              <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
                <path d="M14 8h2.5V5.5H14c-1.9 0-3.5 1.6-3.5 3.5v2H8.5V14H10.5v6h3v-6H16l.5-3h-3V9c0-.6.4-1 1-1Z" />
              </svg>
            </span>
            <span
              aria-disabled="true"
              title="Enlace de TikTok pendiente de confirmación"
              className="inline-flex h-11 w-11 cursor-not-allowed items-center justify-center rounded-full bg-white/10 opacity-45"
            >
              <span className="sr-only">TikTok (próximamente)</span>
              <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
                <path d="M16.5 4c.5 1.8 1.8 3.2 3.5 3.7v2.4c-1.2-.1-2.3-.5-3.3-1.1v5.5c0 3.1-2.5 5.6-5.6 5.6S5.5 17.6 5.5 14.5 8 8.9 11.1 8.9c.3 0 .6 0 .9.1v2.5c-.3-.1-.6-.1-.9-.1-1.7 0-3.1 1.4-3.1 3.1s1.4 3.1 3.1 3.1 3.1-1.4 3.1-3.1V4h2.3Z" />
              </svg>
            </span>
          </div>
        </div>
      </div>

      <div className="border-t border-white/20">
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
