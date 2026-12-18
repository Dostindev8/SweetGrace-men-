"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SITE } from "@/data/site";
import { HERO_IMAGE, PRODUCT_IMAGES, FEATURED_PRODUCT_IDS } from "@/data/product-images";

/** Minimum time so the intro feels intentional (ms). */
export const INTRO_MIN_MS = 1200;
/** Maximum time before graceful exit if an asset is slow (ms). */
export const INTRO_MAX_MS = 4000;
/** Exit fade/slide duration (≤ 400 ms). */
export const INTRO_EXIT_MS = 360;

function decodeImage(src: string): Promise<void> {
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

function unlockPage() {
  document.documentElement.classList.remove("sg-intro-lock");
  document.documentElement.classList.add("sg-intro-skip");
  document.body.style.overflow = "";
}

function getCriticalAssets(): string[] {
  const assets: string[] = [
    SITE.intro.emblemSrc,
    SITE.intro.kitchenSrc,
    HERO_IMAGE.src,
  ];
  for (const id of FEATURED_PRODUCT_IDS.slice(0, 3)) {
    const img = PRODUCT_IMAGES[id];
    if (img) assets.push(img.src);
  }
  return Array.from(new Set(assets));
}

function HeartSvg({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 32 30"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="sgHeartGrad" cx="32%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FFC2D6" />
          <stop offset="55%" stopColor="#EA5C8B" />
          <stop offset="100%" stopColor="#C4255B" />
        </radialGradient>
      </defs>
      <path
        fill="url(#sgHeartGrad)"
        d="M16 28.5S1.5 19.6 1.5 9.8C1.5 4.8 5.4 1 10.2 1c2.8 0 4.8 1.5 5.8 3.1C17 2.5 19 1 21.8 1 26.6 1 30.5 4.8 30.5 9.8 30.5 19.6 16 28.5 16 28.5z"
      />
    </svg>
  );
}

export function Intro() {
  const [phase, setPhase] = useState<"boot" | "show" | "exit" | "gone">("boot");
  const [progress, setProgress] = useState(0);
  const finishedRef = useRef(false);
  const exitTimerRef = useRef<number | null>(null);

  const finish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    try {
      window.sessionStorage.setItem(SITE.intro.sessionKey, "1");
    } catch {
      // Private browsing / restricted storage — still exit cleanly
    }
    setProgress(1);
    setPhase("exit");
    exitTimerRef.current = window.setTimeout(() => {
      setPhase("gone");
      unlockPage();
      const main = document.getElementById("contenido-principal");
      if (main instanceof HTMLElement) {
        main.removeAttribute("inert");
        main.removeAttribute("aria-hidden");
        main.focus();
      }
      window.dispatchEvent(new CustomEvent("sg-intro-done"));
    }, INTRO_EXIT_MS);
  }, []);

  useEffect(() => {
    let seen = false;
    try {
      seen = window.sessionStorage.getItem(SITE.intro.sessionKey) === "1";
    } catch {
      seen = false;
    }

    if (seen) {
      unlockPage();
      setPhase("gone");
      window.dispatchEvent(new CustomEvent("sg-intro-done"));
      return;
    }

    document.documentElement.classList.add("sg-intro-lock");
    setPhase("show");
    document.body.style.overflow = "hidden";
    const main = document.getElementById("contenido-principal");
    if (main) {
      main.setAttribute("inert", "");
      main.setAttribute("aria-hidden", "true");
    }

    const startedAt = performance.now();
    const assets = getCriticalAssets();
    const total = Math.max(1, assets.length);
    let loaded = 0;
    let assetsDone = false;
    let minWaitTimer: number | null = null;

    const maxTimer = window.setTimeout(() => finish(), INTRO_MAX_MS);

    let raf = 0;
    const tick = () => {
      if (finishedRef.current) return;
      const elapsed = performance.now() - startedAt;
      const timeRatio = Math.min(1, elapsed / INTRO_MIN_MS);
      const assetRatio = loaded / total;
      // Reflect real preload progress bounded smoothly by time so bar feels alive
      const combined = Math.min(
        assetsDone ? 0.99 : 0.92,
        Math.max(assetRatio * 0.85, timeRatio * 0.45 + assetRatio * 0.55)
      );
      setProgress(combined);
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);

    const tracked = assets.map((src) =>
      decodeImage(src).finally(() => {
        loaded += 1;
      })
    );

    void Promise.all(tracked).finally(() => {
      assetsDone = true;
      const remaining = Math.max(0, INTRO_MIN_MS - (performance.now() - startedAt));
      minWaitTimer = window.setTimeout(() => finish(), remaining);
    });

    return () => {
      window.clearTimeout(maxTimer);
      if (minWaitTimer !== null) window.clearTimeout(minWaitTimer);
      if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
      window.cancelAnimationFrame(raf);
    };
  }, [finish]);

  if (phase === "gone") return null;

  const pct = Math.round(Math.min(100, progress * 100));

  return (
    <div
      role="dialog"
      data-phase={phase}
      aria-modal="true"
      aria-label={`Bienvenida a ${SITE.name}`}
      className={`sg-intro-overlay fixed inset-0 z-[90] flex h-[100dvh] min-h-[100svh] max-h-[100dvh] flex-col items-center justify-center overflow-hidden px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] ${
        phase === "exit" ? "pointer-events-none sg-intro-exit" : "opacity-100"
      }`}
      style={{ "--intro-exit": `${INTRO_EXIT_MS}ms` } as React.CSSProperties}
    >
      {/* Layer B: Opaque kitchen & cheesecake photo (no broken alpha PNG) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
        <picture className="block h-full w-full">
          <source type="image/webp" srcSet={SITE.intro.kitchenSrcSetWebp} sizes="100vw" />
          <source type="image/jpeg" srcSet={SITE.intro.kitchenSrcSetJpg} sizes="100vw" />
          <img
            src={SITE.intro.kitchenFallback}
            alt=""
            width={576}
            height={1024}
            decoding="async"
            fetchPriority="high"
            className="h-full w-full object-cover object-[center_72%]"
          />
        </picture>
      </div>

      {/* Layer C: Soft veil gradient for AA contrast */}
      <div aria-hidden="true" className="sg-intro-veil pointer-events-none absolute inset-0" />

      {/* Layer D: Inline SVG pink corner waves */}
      <svg
        aria-hidden="true"
        viewBox="0 0 260 180"
        preserveAspectRatio="none"
        className="pointer-events-none absolute top-0 left-0 h-24 w-40 sm:h-36 sm:w-64"
      >
        <path
          d="M0,0 L260,0 C190,14 115,48 56,118 C32,146 14,166 0,180 Z"
          fill="#F45B93"
          opacity="0.88"
        />
        <path
          d="M0,0 L215,0 C156,16 96,46 46,104 C26,128 11,148 0,162 Z"
          fill="#FF8DB6"
          opacity="0.7"
        />
      </svg>

      <svg
        aria-hidden="true"
        viewBox="0 0 260 180"
        preserveAspectRatio="none"
        className="pointer-events-none absolute right-0 bottom-0 h-24 w-44 sm:h-36 sm:w-64"
      >
        <path
          d="M260,180 L0,180 C74,164 148,132 204,64 C228,36 246,16 260,0 Z"
          fill="#F45B93"
          opacity="0.88"
        />
        <path
          d="M260,180 L48,180 C108,162 166,132 214,76 C234,52 249,32 260,18 Z"
          fill="#FF8DB6"
          opacity="0.7"
        />
      </svg>

      {/* Layer E: Decorative SVG hearts (static under prefers-reduced-motion) */}
      <div
        aria-hidden="true"
        className="sg-intro-hearts pointer-events-none absolute inset-0 overflow-hidden"
      >
        <HeartSvg className="sg-svg-heart sg-svg-heart-1" />
        <HeartSvg className="sg-svg-heart sg-svg-heart-2" />
        <HeartSvg className="sg-svg-heart sg-svg-heart-3 hidden sm:block" />
        <HeartSvg className="sg-svg-heart sg-svg-heart-4" />
        <HeartSvg className="sg-svg-heart sg-svg-heart-5" />
        <HeartSvg className="sg-svg-heart sg-svg-heart-6 hidden sm:block" />
      </div>

      {/* Discreet keyboard-accessible Skip button */}
      <button
        type="button"
        onClick={finish}
        className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-[max(0.75rem,env(safe-area-inset-right))] z-20 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[var(--rosa)]/35 bg-white/90 px-4 py-2 text-sm font-bold text-[var(--rosa-texto)] shadow-sm backdrop-blur-sm transition hover:bg-white active:scale-[0.97]"
      >
        Saltar
      </button>

      {/* Main splash content — positioned in upper/center band so bottom cheesecake breathes */}
      <div className="relative z-10 flex w-full max-w-md flex-col items-center justify-center overflow-visible text-center md:max-w-lg -translate-y-[4svh] landscape:translate-y-0">
        <div
          className="sg-intro-logo relative mb-2 flex items-center justify-center rounded-full border-[3px] border-[var(--rosa)] bg-white p-1.5 shadow-[0_12px_32px_rgba(214,62,111,0.3)] sm:mb-3"
          style={{
            width: "min(clamp(140px, 44vw, 240px), 34svh)",
            height: "min(clamp(140px, 44vw, 240px), 34svh)",
          }}
        >
          {/* Native img so emblem renders on first HTML paint */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={SITE.intro.emblemSrc}
            alt={`${SITE.name} — ${SITE.tagline}`}
            width={240}
            height={240}
            decoding="async"
            className="h-full w-full rounded-full object-contain"
          />
        </div>

        <p className="font-script overflow-visible px-2 text-[clamp(1.75rem,6.5svh,3.25rem)] leading-[1.2] font-bold text-[var(--teal-oscuro)] drop-shadow-[0_1px_8px_rgba(255,255,255,0.9)]">
          Endulza tus momentos
        </p>

        <p className="mt-1 flex flex-wrap items-center justify-center gap-1.5 overflow-visible text-[0.9rem] leading-snug font-bold text-[var(--teal-oscuro)] sm:mt-1.5 sm:text-base">
          <span>{SITE.tagline}</span>
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4 shrink-0 fill-[var(--rosa-fuerte)]"
            aria-hidden="true"
          >
            <path d="M12 21s-6.7-4.35-9.33-7.4C.8 11.4 1.1 8.2 3.4 6.5c2-1.5 4.7-1 6.1.7L12 9l2.5-1.8c1.4-1.7 4.1-2.2 6.1-.7 2.3 1.7 2.6 4.9.73 7.1C18.7 16.65 12 21 12 21z" />
          </svg>
        </p>

        <div className="mt-3 w-full max-w-[17rem] sm:mt-5 sm:max-w-xs">
          <div className="mb-1.5 flex items-center gap-2" aria-hidden="true">
            <span className="h-px flex-1 bg-[var(--rosa)]/50" />
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-[var(--rosa-fuerte)]">
              <path d="M12 21s-6.7-4.35-9.33-7.4C.8 11.4 1.1 8.2 3.4 6.5c2-1.5 4.7-1 6.1.7L12 9l2.5-1.8c1.4-1.7 4.1-2.2 6.1-.7 2.3 1.7 2.6 4.9.73 7.1C18.7 16.65 12 21 12 21z" />
            </svg>
            <span className="h-px flex-1 bg-[var(--rosa)]/50" />
          </div>

          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            aria-label="Cargando experiencia dulce"
            className="sg-intro-track h-3.5 w-full overflow-hidden rounded-full bg-white/95 shadow-[inset_0_1px_3px_rgba(180,35,82,0.2)]"
          >
            <div
              className="sg-intro-bar h-full w-full origin-left rounded-full"
              style={{ transform: `scaleX(${progress})` }}
            />
          </div>

          <p
            role="status"
            aria-live="polite"
            className="mt-1.5 text-[10px] font-extrabold tracking-[0.2em] text-[var(--teal-oscuro)] uppercase sm:text-xs"
          >
            CARGANDO EXPERIENCIA DULCE…
          </p>

          <div className="mt-1.5 flex items-center gap-2" aria-hidden="true">
            <span className="h-px flex-1 bg-[var(--rosa)]/50" />
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-[var(--rosa-fuerte)]">
              <path d="M12 21s-6.7-4.35-9.33-7.4C.8 11.4 1.1 8.2 3.4 6.5c2-1.5 4.7-1 6.1.7L12 9l2.5-1.8c1.4-1.7 4.1-2.2 6.1-.7 2.3 1.7 2.6 4.9.73 7.1C18.7 16.65 12 21 12 21z" />
            </svg>
            <span className="h-px flex-1 bg-[var(--rosa)]/50" />
          </div>
        </div>
      </div>
    </div>
  );
}
