import Image from "next/image";
import { ChevronRight, Heart, MapPin, ShieldCheck, Sparkles, Star } from "lucide-react";
import { WhatsAppIcon } from "@/components/BrandIcons";
import { GOOGLE_REPUTATION } from "@/config/reviews.config";
import { HERO_IMAGE } from "@/data/product-images";
import { SITE } from "@/data/site";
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

      <div className="relative mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-6 px-4 py-8 sm:px-6 md:grid-cols-12 md:py-12">
        <div className="text-center md:col-span-7 md:text-left">
          {/* Compact brand emblem + Google reputation badge */}
          <div className="mb-4 flex flex-wrap items-center justify-center gap-2.5 md:justify-start">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border-2 border-[var(--rosa)] bg-white p-0.5 shadow-sm">
              <Image
                src={SITE.intro.emblemSrc}
                alt={SITE.name}
                width={44}
                height={44}
                className="h-full w-full rounded-full object-contain"
              />
            </span>
            <span
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--rosa)]/25 bg-white/95 px-3.5 py-1.5 text-xs font-extrabold text-[var(--teal-oscuro)] shadow-sm"
              aria-label={GOOGLE_REPUTATION.label}
            >
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
              <span>{GOOGLE_REPUTATION.label}</span>
            </span>
          </div>

          <h1 className="font-sans text-4xl leading-[1.06] font-extrabold text-[var(--teal-oscuro)] sm:text-5xl lg:text-6xl">
            Endulza tus
            <span className="mt-1 flex items-center justify-center gap-2 md:justify-start">
              <span className="font-script text-5xl font-bold text-[var(--rosa-texto)] sm:text-6xl lg:text-7xl">
                momentos
              </span>
              <Heart
                className="h-6 w-6 fill-[var(--rosa)] text-[var(--rosa-texto)] sm:h-7 sm:w-7"
                aria-hidden="true"
              />
            </span>
          </h1>

          <p className="mt-3 text-base font-bold text-[var(--tinta)]/80 sm:text-lg">
            {SITE.tagline}
          </p>

          {/* Service chips */}
          <ul
            aria-label="Información del servicio"
            className="mt-4 flex flex-wrap items-center justify-center gap-2 md:justify-start"
          >
            <li className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-[var(--teal-oscuro)] shadow-sm ring-1 ring-[var(--rosa)]/20">
              <Sparkles className="h-3.5 w-3.5 text-[var(--rosa-texto)]" aria-hidden="true" />
              Hecho por encargo
            </li>
            <li className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-[var(--teal-oscuro)] shadow-sm ring-1 ring-[var(--rosa)]/20">
              <MapPin className="h-3.5 w-3.5 text-[var(--rosa-texto)]" aria-hidden="true" />
              Santo Domingo
            </li>
            <li className="inline-flex items-center gap-1.5 rounded-full bg-[var(--menta-suave)] px-3 py-1.5 text-xs font-bold text-[var(--menta-fuerte)] shadow-sm ring-1 ring-[var(--menta-fuerte)]/20">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Entrega con 50% de depósito
            </li>
          </ul>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 md:justify-start">
            <a
              href="#menu"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[var(--rosa-cta)] px-7 py-3 text-base font-bold text-white shadow-md transition hover:bg-[var(--rosa-fuerte)] active:scale-[0.98]"
            >
              Ver menú
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </a>
            <a
              href={buildGenericInquiryUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[var(--rosa)]/35 bg-white px-6 py-3 text-base font-bold text-[var(--teal-oscuro)] shadow-sm transition hover:bg-[var(--rosa-suave)]/60 active:scale-[0.98]"
            >
              <WhatsAppIcon className="h-5 w-5 text-[var(--whatsapp-cta)]" />
              Ordena por WhatsApp
            </a>
          </div>
        </div>

        <div className="relative flex justify-center md:col-span-5">
          <div
            aria-hidden="true"
            className="absolute top-4 right-8 h-40 w-40 rounded-full bg-[var(--menta)]/70 blur-xl sm:h-52 sm:w-52"
          />
          <div
            aria-hidden="true"
            className="absolute bottom-6 left-6 h-36 w-36 rounded-full bg-[var(--rosa-suave)] blur-xl"
          />
          <div className="relative h-64 w-64 sm:h-76 sm:w-76 md:h-[21rem] md:w-[21rem]">
            <Image
              src={HERO_IMAGE.src}
              alt={HERO_IMAGE.alt}
              fill
              priority
              sizes="(max-width: 640px) 256px, (max-width: 768px) 304px, 336px"
              className="object-contain drop-shadow-[0_18px_35px_rgba(234,118,157,0.28)]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
