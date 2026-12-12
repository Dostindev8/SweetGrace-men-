import Image from "next/image";
import { ChevronRight, Heart, Sparkles } from "lucide-react";
import { WhatsAppIcon } from "@/components/BrandIcons";
import { HERO_IMAGE } from "@/data/product-images";
import { buildGenericInquiryUrl } from "@/lib/whatsapp";

export function Hero() {
  return (
    <section
      id="inicio"
      className="relative overflow-hidden border-b border-[var(--rosa)]/15"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-10 h-56 w-56 rounded-full bg-[var(--menta)]/55 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-[var(--rosa-suave)]/80 blur-2xl"
      />

      <div className="relative mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 md:grid-cols-12 md:py-14">
        <div className="text-center md:col-span-6 md:text-left">
          <h1 className="font-serif text-4xl leading-[1.05] font-bold text-[var(--teal-oscuro)] sm:text-5xl lg:text-6xl">
            Endulza tus
            <span className="mt-1 flex items-center justify-center gap-2 md:justify-start">
              <span className="font-script text-5xl font-bold text-[var(--rosa-texto)] sm:text-6xl lg:text-7xl">
                momentos
              </span>
              <Heart
                className="h-6 w-6 fill-[var(--rosa)] text-[var(--rosa-texto)] sm:h-7 sm:w-7"
                aria-hidden="true"
              />
              <Sparkles
                className="hidden h-5 w-5 text-[var(--rosa-fuerte)] sm:block"
                aria-hidden="true"
              />
            </span>
          </h1>

          <p className="mt-4 max-w-xl text-base font-semibold text-[var(--tinta)]/85 sm:text-lg md:mx-0 mx-auto">
            Postres hechos con amor, para cada ocasión.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3 md:justify-start">
            <a
              href={buildGenericInquiryUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[var(--rosa-cta)] px-7 py-3 text-base font-bold text-white shadow-md transition hover:bg-[var(--rosa-fuerte)]"
            >
              <WhatsAppIcon className="h-5 w-5" />
              Ordena Ahora
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="relative flex justify-center md:col-span-6">
          <div
            aria-hidden="true"
            className="absolute top-4 right-8 h-40 w-40 rounded-full bg-[var(--menta)]/70 blur-xl sm:h-52 sm:w-52"
          />
          <div
            aria-hidden="true"
            className="absolute bottom-6 left-6 h-36 w-36 rounded-full bg-[var(--rosa-suave)] blur-xl"
          />
          <div className="relative h-72 w-72 sm:h-80 sm:w-80 md:h-[22rem] md:w-[22rem]">
            <Image
              src={HERO_IMAGE.src}
              alt={HERO_IMAGE.alt}
              fill
              priority
              sizes="(max-width: 640px) 288px, (max-width: 768px) 320px, 352px"
              className="object-contain drop-shadow-[0_18px_35px_rgba(234,118,157,0.28)]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
