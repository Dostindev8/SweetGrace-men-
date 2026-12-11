import Image from "next/image";
import { ChevronRight } from "lucide-react";
import { BUSINESS } from "@/config/business";
import { WhatsAppIcon } from "@/components/BrandIcons";
import { buildGenericInquiryUrl } from "@/lib/whatsapp";

export function Hero() {
  return (
    <section
      id="inicio"
      className="relative overflow-hidden border-b border-[var(--rosa)]/15 bg-gradient-to-br from-[var(--rosa-suave)]/70 via-[var(--crema)] to-[var(--menta)]/40"
    >
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 md:grid-cols-12 md:py-14">
        <div className="text-center md:col-span-7 md:text-left">
          <span className="inline-block rounded-full bg-[var(--menta)]/80 px-4 py-1.5 text-xs font-extrabold tracking-wide text-[var(--tinta)] uppercase">
            Menú Digital · RD$
          </span>

          <h1 className="mt-4 font-serif text-4xl leading-tight font-bold text-[var(--tinta)] sm:text-5xl">
            Endulza tus{" "}
            <span className="font-script text-5xl font-bold text-[var(--rosa-texto)] sm:text-6xl">
              momentos
            </span>
          </h1>

          <p className="mt-4 max-w-xl text-base font-semibold text-[var(--tinta)]/85 sm:text-lg md:mx-0 mx-auto">
            Postres hechos con amor, para cada ocasión.
          </p>

          <p className="mt-2 max-w-lg text-sm text-[var(--tinta)]/70 md:mx-0 mx-auto">
            {BUSINESS.tagline}. Elige tus favoritos, selecciona la presentación y
            envía tu pedido directo por WhatsApp.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3 md:justify-start">
            <a
              href="#menu"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[var(--rosa-cta)] px-7 py-3 text-base font-bold text-white shadow-md transition hover:bg-[var(--rosa-fuerte)]"
            >
              Ordena Ahora
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </a>

            <a
              href={buildGenericInquiryUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[var(--whatsapp-cta)] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:brightness-95"
            >
              <WhatsAppIcon className="h-5 w-5" />
              Consultar por WhatsApp
            </a>
          </div>
        </div>

        <div className="flex justify-center md:col-span-5">
          <div className="relative h-64 w-64 sm:h-72 sm:w-72 md:h-80 md:w-80">
            <Image
              src="/images/products/cheesecakes.svg"
              alt="Cheesecake artesanal de Sweet Grace con salsa de fresa"
              fill
              priority
              sizes="(max-width: 640px) 256px, (max-width: 768px) 288px, 320px"
              className="object-contain drop-shadow-md"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
