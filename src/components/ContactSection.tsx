import { Mail, MessageCircle } from "lucide-react";
import { SITE } from "@/data/site";
import { WhatsAppIcon } from "@/components/BrandIcons";
import { buildGenericInquiryUrl } from "@/lib/whatsapp";

export function ContactSection() {
  return (
    <section
      id="contacto"
      aria-labelledby="contacto-heading"
      className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6"
    >
      <div className="text-center">
        <h2
          id="contacto-heading"
          className="font-serif text-3xl font-bold text-[var(--teal-oscuro)]"
        >
          Contacto
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm font-semibold text-[var(--tinta)]/80">
          Escríbenos y te ayudamos a elegir el postre perfecto para tu ocasión.
        </p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <a
          href={buildGenericInquiryUrl()}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`WhatsApp ${SITE.whatsappDisplay}`}
          className="sg-card flex min-h-[88px] items-center gap-4 border border-[var(--rosa)]/15 p-5 transition hover:border-[var(--rosa)]/40"
        >
          <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[var(--whatsapp-cta)] text-white">
            <WhatsAppIcon className="h-7 w-7" />
          </span>
          <span className="text-left">
            <span className="flex items-center gap-1.5 text-xs font-extrabold tracking-wide text-[var(--whatsapp-cta)] uppercase">
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              WhatsApp
            </span>
            <span className="mt-1 block text-lg font-extrabold text-[var(--tinta)]">
              {SITE.whatsappDisplay}
            </span>
          </span>
        </a>

        <a
          href={`mailto:${SITE.email}`}
          aria-label={`Correo ${SITE.email}`}
          className="sg-card flex min-h-[88px] items-center gap-4 border border-[var(--rosa)]/15 p-5 transition hover:border-[var(--rosa)]/40"
        >
          <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[var(--rosa-cta)] text-white">
            <Mail className="h-7 w-7" aria-hidden="true" />
          </span>
          <span className="text-left">
            <span className="text-xs font-extrabold tracking-wide text-[var(--rosa-texto)] uppercase">
              Correo
            </span>
            <span className="mt-1 block break-all text-base font-extrabold text-[var(--tinta)] sm:text-lg">
              {SITE.email}
            </span>
          </span>
        </a>
      </div>
    </section>
  );
}
