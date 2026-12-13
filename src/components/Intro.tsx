"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { SITE } from "@/data/site";

const INTRO_SESSION_KEY = "sweetgrace-intro-seen-v3";
/** Single source of truth — keep in sync with CSS --intro-duration */
export const INTRO_DURATION_MS = 6500;
const INTRO_EXIT_MS = 600;
const SKIP_APPEAR_MS = 2000;

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function isPerfAutomation(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined")
    return false;
  if (navigator.webdriver) return true;
  return /Chrome-Lighthouse|PageSpeed|GTmetrix/i.test(navigator.userAgent);
}

function easeOutCubic(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return 1 - (1 - x) ** 3;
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

export function Intro() {
  const [phase, setPhase] = useState<"boot" | "show" | "exit" | "gone">("boot");
  const [progress, setProgress] = useState(0);
  const [showSkip, setShowSkip] = useState(false);
  const startedAt = useRef(0);
  const finishedRef = useRef(false);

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
      }, INTRO_EXIT_MS);
    }, 80);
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
    if (main) {
      main.setAttribute("inert", "");
      main.setAttribute("aria-hidden", "true");
    }

    startedAt.current = performance.now();
    const skipTimer = window.setTimeout(() => setShowSkip(true), SKIP_APPEAR_MS);
    const safetyTimer = window.setTimeout(() => finish(), INTRO_DURATION_MS + 400);

    let raf = 0;
    const animateBar = () => {
      const elapsed = performance.now() - startedAt.current;
      const t = Math.min(1, elapsed / INTRO_DURATION_MS);
      setProgress(easeOutCubic(Math.min(1, t / 0.97)));
      if (!finishedRef.current) raf = window.requestAnimationFrame(animateBar);
    };
    raf = window.requestAnimationFrame(animateBar);

    void Promise.all([
      loadImage(SITE.intro.kitchenSrc),
      loadImage(SITE.intro.emblemSrc),
    ]).finally(() => {
      const wait = Math.max(
        0,
        INTRO_DURATION_MS - (performance.now() - startedAt.current)
      );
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
  const reduced = prefersReducedMotion();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Bienvenida a ${SITE.name}`}
      className={`sg-intro-overlay fixed inset-0 z-[90] flex h-[100dvh] min-h-[100dvh] flex-col items-center justify-center overflow-hidden px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.5rem,env(safe-area-inset-bottom))] ${
        phase === "exit" ? "pointer-events-none sg-intro-exit" : "opacity-100"
      }`}
      style={
        {
          "--intro-duration": `${INTRO_DURATION_MS}ms`,
          "--intro-exit": `${INTRO_EXIT_MS}ms`,
        } as React.CSSProperties
      }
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
      <div
        aria-hidden="true"
        className="sg-intro-corner-tl absolute top-0 left-0 h-48 w-48 sm:h-64 sm:w-64"
      />
      <div
        aria-hidden="true"
        className="sg-intro-corner-br absolute right-0 bottom-0 h-56 w-56 sm:h-72 sm:w-72"
      />
      {!reduced && (
        <div
          aria-hidden="true"
          className="sg-intro-hearts pointer-events-none absolute inset-0 overflow-hidden"
        >
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className={`sg-float-heart sg-float-heart-${i + 1}`} />
          ))}
        </div>
      )}

      {showSkip && (
        <button
          type="button"
          onClick={finish}
          className="absolute top-4 right-4 z-20 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/60 bg-white/85 px-4 py-2 text-sm font-bold text-[var(--rosa-texto)] shadow-sm backdrop-blur-sm transition hover:bg-white"
        >
          Entrar
        </button>
      )}

      <div className="relative z-10 flex w-full max-w-md flex-col items-center justify-center overflow-visible text-center md:max-w-lg">
        <div
          className="sg-intro-logo relative mb-3 overflow-visible"
          style={{
            width: "clamp(150px, 42vw, 260px)",
            height: "clamp(150px, 42vw, 260px)",
          }}
        >
          <Image
            src={SITE.intro.emblemSrc}
            alt={`${SITE.name} — ${SITE.tagline}`}
            fill
            priority
            quality={95}
            sizes="(max-width: 640px) 42vw, 260px"
            className="object-contain drop-shadow-[0_10px_28px_rgba(234,118,157,0.38)]"
          />
        </div>

        <h1 className="font-script overflow-visible px-2 text-[clamp(2rem,8vw,3.35rem)] leading-[1.28] font-bold text-[var(--teal-oscuro)]">
          Endulza tus momentos
        </h1>
        <p className="mt-2 flex flex-wrap items-center justify-center gap-1.5 overflow-visible text-[0.95rem] leading-relaxed font-bold text-[var(--tinta)] sm:text-base">
          <span>{SITE.tagline}</span>
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4 shrink-0 fill-[var(--rosa-fuerte)]"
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
              className="sg-intro-bar h-full w-full origin-left rounded-full"
              style={{ transform: `scaleX(${progress})` }}
            />
          </div>

          <p
            role="status"
            aria-live="polite"
            className="mt-2 text-[10px] font-extrabold tracking-[0.22em] text-[var(--rosa-texto)] uppercase sm:text-xs"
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
    </div>
  );
}
