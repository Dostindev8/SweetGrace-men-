import { BUSINESS } from "@/config/business";
import { InstagramIcon, WhatsAppIcon } from "@/components/BrandIcons";
import { buildGenericInquiryUrl } from "@/lib/whatsapp";

export function Footer() {
  return (
    <footer
      id="contacto"
      className="mt-8 bg-[var(--rosa-cta)] text-white"
    >
      <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-4 px-4 py-8 text-center sm:flex-row sm:px-6 sm:text-left">
        <div>
          <p className="font-serif text-lg font-bold">
            {BUSINESS.name} · Postres que endulzan momentos
          </p>
          <p className="mt-1 text-xs font-semibold text-white/90">
            Pedidos por WhatsApp: {BUSINESS.whatsappDisplay} · Instagram @
            {BUSINESS.instagramHandle}
          </p>
        </div>

        <div className="flex items-center gap-3">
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
        </div>
      </div>
    </footer>
  );
}
