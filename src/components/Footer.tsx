import { BUSINESS } from "@/config/business";
import {
  FacebookIcon,
  InstagramIcon,
  TikTokIcon,
  WhatsAppIcon,
} from "@/components/BrandIcons";
import { buildGenericInquiryUrl } from "@/lib/whatsapp";

export function Footer() {
  return (
    <footer id="contacto" className="mt-8 bg-[var(--rosa-footer)] text-white">
      <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-4 px-4 py-6 text-center sm:flex-row sm:px-6 sm:text-left">
        <p className="font-serif text-base font-bold sm:text-lg">
          {BUSINESS.name} • Postres que endulzan momentos ♡
        </p>

        <div className="flex items-center gap-2.5">
          <a
            href={BUSINESS.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Instagram oficial de ${BUSINESS.name} (@${BUSINESS.instagramHandle})`}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
          >
            <InstagramIcon className="h-5 w-5" />
          </a>

          <a
            href={buildGenericInquiryUrl()}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`WhatsApp oficial de ${BUSINESS.name}`}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
          >
            <WhatsAppIcon className="h-5 w-5" />
          </a>

          {/* URLs reales pendientes del cliente — no inventar enlaces */}
          <span
            role="link"
            aria-disabled="true"
            title="Facebook por confirmar"
            className="inline-flex h-11 w-11 cursor-not-allowed items-center justify-center rounded-full bg-white/10 text-white/55"
          >
            <FacebookIcon className="h-5 w-5" />
            <span className="sr-only">Facebook (enlace por confirmar)</span>
          </span>
          <span
            role="link"
            aria-disabled="true"
            title="TikTok por confirmar"
            className="inline-flex h-11 w-11 cursor-not-allowed items-center justify-center rounded-full bg-white/10 text-white/55"
          >
            <TikTokIcon className="h-5 w-5" />
            <span className="sr-only">TikTok (enlace por confirmar)</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
