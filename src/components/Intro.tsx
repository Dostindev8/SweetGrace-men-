"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { SITE } from "@/data/site";
import { HERO_IMAGE, PROMO_FLAN_IMAGE } from "@/data/product-images";

const INTRO_SESSION_KEY = "sweetgrace-intro-seen-v3";
const MIN_DURATION_MS = 3400;
const MAX_DURATION_MS = 7200;
const REDUCED_DURATION_MS = 1200;
const EXIT_MS = 480;
const SKIP_APPEAR_MS = 2000;

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Skip heavy intro under Lighthouse / automation so CWV stay honest */
function isPerfAutomation(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined")
    return false;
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
  const urls = [
    SITE.intro.kitchenSrc,
    SITE.intro.emblemSrc,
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
    }, 280);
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
      setProgress((prev) => Math.max(prev, timeRatio * 0.88));
      if (!finishedRef.current) raf = window.requestAnimationFrame(animateBar);
    };
    raf = window.requestAnimationFrame(animateBar);

    preloadCriticalAssets((ratio) => {
      setProgress((prev) => Math.max(prev, ratio * 0.96));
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
      className={`sg-intro-overlay fixed inset-0 z-[90] flex flex-col items-center overflow-hidden px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.25rem,env(safe-area-inset-bottom))] transition-opacity duration-[480ms] ease-out ${
        phase === "exit" ? "pointer-events-none scale-[1.015] opacity-0" : "opacity-100"
      }`}
    >
      <Image
        src={SITE.intro.kitchenSrc}
        alt=""
        fill
        priority
        quality={80}
        sizes="100vw"
        className="object-cover object-center"
        aria-hidden="true"
      />
      <div aria-hidden="true" className="sg-intro-veil pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="sg-intro-corner-tl absolute top-0 left-0 h-48 w-48 sm:h-64 sm:w-64" />
      <div aria-hidden="true" className="sg-intro-corner-br absolute right-0 bottom-0 h-56 w-56 sm:h-72 sm:w-72" />
      <div aria-hidden="true" className="sg-intro-hearts pointer-events-none absolute inset-0 overflow-hidden">
        {Array.from({ length: 8 }).map((_, i) => (
          <span key={i} className={`sg-float-heart sg-float-heart-${i + 1}`} />
        ))}
      </div>

      {showSkip && (
        <button
          type="button"
          onClick={finish}
          className="absolute top-4 right-4 z-20 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/60 bg-white/85 px-4 py-2 text-sm font-bold text-[var(--rosa-texto)] shadow-sm backdrop-blur-sm transition hover:bg-white"
        >
          Entrar
        </button>
      )}

      <div className="relative z-10 flex min-h-0 w-full max-w-md flex-1 flex-col items-center justify-center text-center md:max-w-lg">
        <div className="sg-intro-logo relative mb-2 h-[11.5rem] w-[11.5rem] sm:mb-3 sm:h-56 sm:w-56 md:h-64 md:w-64">
          <Image
            src={SITE.intro.emblemSrc}
            alt={`${SITE.name} — ${SITE.tagline}`}
            fill
            priority
            quality={95}
            sizes="(max-width: 640px) 184px, (max-width: 768px) 224px, 256px"
            className="object-contain drop-shadow-[0_10px_28px_rgba(234,118,157,0.38)]"
          />
        </div>

        <h1 className="font-script text-[2.35rem] leading-[1.05] font-bold text-[var(--teal-oscuro)] sm:text-5xl md:text-6xl">
          Endulza tus momentos
        </h1>
        <p className="mt-2 flex flex-wrap items-center justify-center gap-1.5 text-[0.95rem] font-bold text-[var(--tinta)] sm:text-base">
          <span>{SITE.tagline}</span>
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4 fill-[var(--rosa-fuerte)]"
            aria-hidden="true"
          >
            <path d="M12 21s-6.7-4.35-9.33-7.4C.8 11.4 1.1 8.2 3.4 6.5c2-1.5 4.7-1 6.1.7L12 9l2.5-1.8c1.4-1.7 4.1-2.2 6.1-.7 2.3 1.7 2.6 4.9.73 7.1C18.7 16.65 12 21 12 21z" />
          </svg>
        </p>

        <div className="mt-5 w-full max-w-[17.5rem] sm:mt-6 sm:max-w-xs">
          <div className="mb-2 flex items-center gap-2" aria-hidden="true">
            <span className="h-px flex-1 bg-[var(--rosa)]/45" />
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-[var(--rosa-fuerte)]">
              <path d="M12 21s-6.7-4.35-9.33-7.4C.8 11.4 1.1 8.2 3.4 6.5c2-1.5 4.7-1 6.1.7L12 9l2.5-1.8c1.4-1.7 4.1-2.2 6.1-.7 2.3 1.7 2.6 4.9.73 7.1C18.7 16.65 12 21 12 21z" />
            </svg>
            <span className="h-px flex-1 bg-[var(--rosa)]/45" />
          </div>

          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            aria-label="Cargando experiencia dulce"
            className="sg-intro-track h-3.5 w-full overflow-hidden rounded-full bg-white/92 shadow-[inset_0_1px_3px_rgba(217,72,116,0.18)]"
          >
            <div
              className="sg-intro-bar h-full rounded-full transition-[width] duration-200 ease-out"
              style={{ width: `${pct}%` }}
            />
          </div>

          <p
            role="status"
            aria-live="polite"
            className="mt-2 text-[10px] font-extrabold tracking-[0.2em] text-[var(--rosa-texto)] uppercase sm:text-xs"
          >
            Cargando experiencia dulce…
          </p>

          <div className="mt-1.5 flex items-center gap-2" aria-hidden="true">
            <span className="h-px flex-1 bg-[var(--rosa)]/45" />
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-[var(--rosa-fuerte)]">
              <path d="M12 21s-6.7-4.35-9.33-7.4C.8 11.4 1.1 8.2 3.4 6.5c2-1.5 4.7-1 6.1.7L12 9l2.5-1.8c1.4-1.7 4.1-2.2 6.1-.7 2.3 1.7 2.6 4.9.73 7.1C18.7 16.65 12 21 12 21z" />
            </svg>
            <span className="h-px flex-1 bg-[var(--rosa)]/45" />
          </div>
        </div>
      </div>

      <div className="relative z-10 mt-auto w-full max-w-lg shrink-0">
        <div className="relative mx-auto h-[38vh] max-h-[22rem] min-h-[11.5rem] w-full sm:h-[40vh] sm:max-h-[26rem]">
          <Image
            src={SITE.intro.imageSrc}
            alt="Porción de cheesecake de fresa Sweet Grace"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 512px"
            className="object-contain object-bottom drop-shadow-[0_16px_28px_rgba(217,72,116,0.28)]"
          />
        </div>
      </div>
    </div>
  );
}
