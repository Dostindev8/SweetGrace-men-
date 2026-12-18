import Image from "next/image";
import { Heart, Sparkles } from "lucide-react";
import { InstagramIcon } from "@/components/BrandIcons";
import { GOOGLE_REPUTATION } from "@/config/reviews.config";
import { SITE } from "@/data/site";

export function AboutSection() {
  return (
    <section
      id="nosotros"
      aria-labelledby="about-heading"
      className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6"
    >
      <div className="relative overflow-hidden rounded-[28px] border border-[var(--rosa)]/20 bg-white/95 p-6 shadow-[var(--sombra-card)] sm:p-10 md:grid md:grid-cols-12 md:items-center md:gap-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-12 h-44 w-44 rounded-full bg-[var(--menta)]/45 blur-2xl"
        />

        <div className="relative z-10 flex justify-center md:col-span-4">
          <div className="flex h-44 w-44 items-center justify-center rounded-full border-4 border-[var(--rosa)] bg-[var(--rosa-suave-bg)] p-2 shadow-[0_12px_28px_rgba(214,62,111,0.2)] sm:h-52 sm:w-52">
            <Image
              src={SITE.intro.emblemSrc}
              alt={`${SITE.businessName} — ${SITE.tagline}`}
              width={200}
              height={200}
              className="h-full w-full rounded-full object-contain"
            />
          </div>
        </div>

        <div className="relative z-10 mt-6 text-center md:col-span-8 md:mt-0 md:text-left">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-[var(--rosa-suave)] px-3.5 py-1 text-xs font-extrabold tracking-wider text-[var(--rosa-texto)] uppercase">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Nuestra historia
          </p>

          <h2
            id="about-heading"
            className="mt-3 text-3xl font-extrabold text-[var(--teal-oscuro)] sm:text-4xl"
          >
            Sabor clásico y{" "}
            <span className="font-script text-4xl text-[var(--rosa-texto)] sm:text-5xl">
              tradicional
            </span>
          </h2>

          <p className="mt-4 text-base leading-relaxed font-semibold text-[var(--tinta)]/85 sm:text-lg">
            “Deliciosos postres hechos con recetas con el sabor clásico y tradicional
            de la abuela.”
          </p>

          <p className="mt-3 text-sm leading-relaxed text-[var(--tinta)]/75">
            En <strong>{SITE.businessName}</strong> preparamos cada postre por encargo
            en {SITE.city}, cuidando cada detalle para acompañar tus celebraciones,
            reuniones y momentos especiales.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 md:justify-start">
            <a
              href={SITE.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--rosa)]/30 bg-[var(--rosa-suave-bg)] px-4 py-2 text-sm font-bold text-[var(--rosa-texto)] transition hover:bg-[var(--rosa-suave)]"
            >
              <InstagramIcon className="h-4 w-4" />
              @{SITE.instagramHandle}
            </a>
            <span className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[var(--menta-suave)] px-4 py-2 text-xs font-extrabold text-[var(--menta-fuerte)]">
              <Heart className="h-3.5 w-3.5 fill-[var(--menta-fuerte)]" aria-hidden="true" />
              {GOOGLE_REPUTATION.label}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
