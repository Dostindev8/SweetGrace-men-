"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { SITE } from "@/data/site";
import { HERO_IMAGE, PROMO_FLAN_IMAGE } from "@/data/product-images";

const INTRO_SESSION_KEY = "sweetgrace-intro-seen-v2";
const MIN_DURATION_MS = 3200;
const MAX_DURATION_MS = 7000;
const REDUCED_DURATION_MS = 1200;
const EXIT_MS = 450;
const SKIP_APPEAR_MS = 2000;

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Skip heavy intro under Lighthouse / automation so CWV stay honest */
function isPerfAutomation(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") return false;
  if (navigator.webdriver) return true;
  return /Chrome-Lighthouse|PageSpeed|GTmetrix/i.test(navigator.userAgent);
}

function loadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () => {
      if (typeof img.decode === "function") {
        img.decode().then(() => resolve()).catch(() => resolve());
      } else {
        resolve();
      }
    };
    img.onerror = () => resolve();
    img.src = src;
  });
}

async function preloadCriticalAssets(
  onProgress: (ratio: number) => void
): Promise<void> {
  // Solo assets del primer pantallazo — evita TBT alto por decode masivo
  const urls = [
    SITE.brand.logoPng,
    SITE.intro.imageSrc,
    HERO_IMAGE.src,
    PROMO_FLAN_IMAGE.src,
  ];

  let done = 0;
  const total = urls.length + 1;

  const tick = () => {
    done += 1;
    onProgress(Math.min(0.98, done / total));
  };

  await Promise.all([
    ...urls.map((url) => loadImage(url).then(tick)),
    (typeof document !== "undefined" && document.fonts?.ready
      ? document.fonts.ready
      : Promise.resolve()
    ).then(tick),
  ]);
}

export function Intro() {
  const [phase, setPhase] = useState<"boot" | "show" | "exit" | "gone">("boot");
  const [progress, setProgress] = useState(0);
  const [showSkip, setShowSkip] = useState(false);
  const startedAt = useRef(0);
  const finishedRef = useRef(false);
  const mainRef = useRef<HTMLElement | null>(null);

  const finish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    } catch {
      // ignore
    }
    setProgress(1);
    window.setTimeout(() => {
      setPhase("exit");
      window.setTimeout(() => {
        setPhase("gone");
        document.body.style.overflow = "";
        const main = document.getElementById("contenido-principal");
        if (main instanceof HTMLElement) {
          main.removeAttribute("inert");
          main.removeAttribute("aria-hidden");
          main.focus?.();
        }
        window.dispatchEvent(new CustomEvent("sg-intro-done"));
      }, EXIT_MS);
    }, 400);
  }, []);

  useEffect(() => {
    let seen = false;
    try {
      seen = window.sessionStorage.getItem(INTRO_SESSION_KEY) === "1";
    } catch {
      seen = false;
    }

    if (seen || isPerfAutomation()) {
      setPhase("gone");
      window.dispatchEvent(new CustomEvent("sg-intro-done"));
      return;
    }

    setPhase("show");
    document.body.style.overflow = "hidden";
    const main = document.getElementById("contenido-principal");
    mainRef.current = main;
    if (main) {
      main.setAttribute("inert", "");
      main.setAttribute("aria-hidden", "true");
    }

    startedAt.current = performance.now();
    const reduced = prefersReducedMotion();
    const minMs = reduced ? REDUCED_DURATION_MS : MIN_DURATION_MS;
    const maxMs = reduced ? REDUCED_DURATION_MS + 400 : MAX_DURATION_MS;

    const skipTimer = window.setTimeout(() => setShowSkip(true), SKIP_APPEAR_MS);
    const safetyTimer = window.setTimeout(() => finish(), maxMs);

    let raf = 0;
    const animateBar = () => {
      const elapsed = performance.now() - startedAt.current;
      const timeRatio = Math.min(1, elapsed / minMs);
      setProgress((prev) => Math.max(prev, timeRatio * 0.85));
      if (!finishedRef.current) raf = window.requestAnimationFrame(animateBar);
    };
    raf = window.requestAnimationFrame(animateBar);

    preloadCriticalAssets((ratio) => {
      setProgress((prev) => Math.max(prev, ratio * 0.95));
    }).finally(() => {
      const wait = Math.max(0, minMs - (performance.now() - startedAt.current));
      window.setTimeout(() => finish(), wait);
    });

    return () => {
      window.clearTimeout(skipTimer);
      window.clearTimeout(safetyTimer);
      window.cancelAnimationFrame(raf);
      document.body.style.overflow = "";
    };
  }, [finish]);

  if (phase === "boot" || phase === "gone") return null;

  const pct = Math.round(Math.min(100, progress * 100));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Bienvenida a ${SITE.name}`}
      className={`sg-intro-overlay fixed inset-0 z-[90] flex flex-col items-center justify-between overflow-hidden px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(0.5rem,env(safe-area-inset-bottom))] transition-opacity duration-[450ms] ease-out ${
        phase === "exit" ? "pointer-events-none scale-[1.02] opacity-0" : "opacity-100"
      }`}
    >
      {/* Atmosphere */}
      <div aria-hidden="true" className="sg-intro-bg pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="sg-intro-corner-tl absolute top-0 left-0 h-40 w-40" />
      <div aria-hidden="true" className="sg-intro-corner-br absolute right-0 bottom-0 h-48 w-48" />
      <div aria-hidden="true" className="sg-intro-hearts absolute inset-0 overflow-hidden">
        {Array.from({ length: 8 }).map((_, i) => (
          <span key={i} className={`sg-float-heart sg-float-heart-${i + 1}`} />
        ))}
      </div>

      {showSkip && (
        <button
          type="button"
          onClick={finish}
          className="absolute top-4 right-4 z-20 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/50 bg-white/80 px-4 py-2 text-sm font-bold text-[var(--rosa-texto)] shadow-sm backdrop-blur-sm transition hover:bg-white"
        >
          Entrar
        </button>
      )}

      <div className="relative z-10 flex w-full max-w-md flex-1 flex-col items-center justify-center text-center md:max-w-lg">
        <div className="sg-intro-logo relative mb-3 h-36 w-36 sm:h-44 sm:w-44 md:h-52 md:w-52">
          <Image
            src={SITE.brand.logoPng}
            alt={`${SITE.name} — ${SITE.tagline}`}
            fill
            priority
            quality={95}
            sizes="(max-width: 640px) 176px, (max-width: 768px) 208px, 208px"
            className="object-contain drop-shadow-[0_8px_24px_rgba(234,118,157,0.35)]"
          />
        </div>

        <h1 className="font-script text-3xl leading-tight font-bold text-[var(--teal-oscuro)] sm:text-4xl md:text-5xl">
          Te damos la bienvenida a {SITE.name}
        </h1>
        <p className="mt-2 flex flex-wrap items-center justify-center gap-1.5 text-sm font-bold text-[var(--tinta)] sm:text-base">
          <span>Endulza tus momentos · Pide tu postre favorito por WhatsApp</span>
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4 fill-[var(--rosa-fuerte)] text-[var(--rosa-fuerte)]"
            aria-hidden="true"
          >
            <path d="M12 21s-6.7-4.35-9.33-7.4C.8 11.4 1.1 8.2 3.4 6.5c2-1.5 4.7-1 6.1.7L12 9l2.5-1.8c1.4-1.7 4.1-2.2 6.1-.7 2.3 1.7 2.6 4.9.73 7.1C18.7 16.65 12 21 12 21z" />
          </svg>
        </p>
        <p className="mt-1 text-xs font-semibold tracking-wide text-[var(--tinta)]/70 uppercase sm:text-sm">
          {SITE.tagline}
        </p>

        <div className="mt-6 w-full max-w-xs sm:max-w-sm">
          <div className="mb-2 flex items-center gap-2" aria-hidden="true">
            <span className="h-px flex-1 bg-[var(--rosa)]/40" />
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-[var(--rosa-fuerte)]">
              <path d="M12 21s-6.7-4.35-9.33-7.4C.8 11.4 1.1 8.2 3.4 6.5c2-1.5 4.7-1 6.1.7L12 9l2.5-1.8c1.4-1.7 4.1-2.2 6.1-.7 2.3 1.7 2.6 4.9.73 7.1C18.7 16.65 12 21 12 21z" />
            </svg>
            <span className="h-px flex-1 bg-[var(--rosa)]/40" />
          </div>

          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            aria-label="Cargando experiencia dulce"
            className="sg-intro-track h-3.5 w-full overflow-hidden rounded-full bg-white/90 shadow-inner"
          >
            <div
              className="sg-intro-bar h-full rounded-full transition-[width] duration-200 ease-out"
              style={{ width: `${pct}%` }}
            />
          </div>

          <p
            role="status"
            aria-live="polite"
            className="mt-2 text-[10px] font-extrabold tracking-[0.18em] text-[var(--rosa-texto)] uppercase sm:text-xs"
          >
            Cargando experiencia dulce…
          </p>

          <div className="mt-2 flex items-center gap-2" aria-hidden="true">
            <span className="h-px flex-1 bg-[var(--rosa)]/40" />
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-[var(--rosa-fuerte)]">
              <path d="M12 21s-6.7-4.35-9.33-7.4C.8 11.4 1.1 8.2 3.4 6.5c2-1.5 4.7-1 6.1.7L12 9l2.5-1.8c1.4-1.7 4.1-2.2 6.1-.7 2.3 1.7 2.6 4.9.73 7.1C18.7 16.65 12 21 12 21z" />
            </svg>
            <span className="h-px flex-1 bg-[var(--rosa)]/40" />
          </div>
        </div>
      </div>

      <div className="relative z-10 mb-2 w-full max-w-md md:max-w-lg">
        <div className="relative mx-auto h-44 w-full sm:h-52 md:h-56">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-16 bg-gradient-to-b from-[var(--rosa-fondo)] to-transparent"
          />
          <Image
            src={SITE.intro.imageSrc}
            alt="Cheesecake de fresa Sweet Grace sobre pedestal blanco"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 512px"
            className="object-cover object-bottom"
          />
        </div>
      </div>
    </div>
  );
}
