"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Heart } from "lucide-react";
import { BUSINESS } from "@/config/business";

const INTRO_SESSION_KEY = "sweetgrace-intro-seen-v1";
const INTRO_DURATION_MS = 2600;

export function Intro() {
  const [visible, setVisible] = useState(false);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(INTRO_SESSION_KEY) === "1") {
        return;
      }
    } catch {
      // sessionStorage unavailable
    }

    setVisible(true);

    const timer = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
      } catch {
        // ignore
      }
      setClosing(true);
      window.setTimeout(() => setVisible(false), 350);
    }, INTRO_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, []);

  const dismiss = () => {
    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    } catch {
      // ignore
    }
    setClosing(true);
    window.setTimeout(() => setVisible(false), 200);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Bienvenida a ${BUSINESS.name}`}
      className={`fixed inset-0 z-[90] flex flex-col items-center justify-center bg-[var(--crema)] px-6 text-center sg-wave-bg transition-opacity duration-300 ${
        closing ? "opacity-0" : "opacity-100"
      }`}
    >
      <button
        type="button"
        onClick={dismiss}
        className="absolute top-4 right-4 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[var(--rosa)]/40 bg-white/90 px-4 py-2 text-sm font-bold text-[var(--rosa-texto)] shadow-sm transition hover:bg-[var(--rosa-suave)]"
      >
        Saltar
      </button>

      <div className="sg-intro-enter flex max-w-sm flex-col items-center">
        <div className="relative h-56 w-80 sm:h-64 sm:w-96">
          <Image
            src="/brand/logo.png"
            alt={`${BUSINESS.name} — ${BUSINESS.tagline}`}
            fill
            priority
            sizes="(max-width: 640px) 320px, 384px"
            className="object-contain mix-blend-multiply"
          />
        </div>

        <p className="mt-2 font-script text-3xl text-[var(--rosa-texto)] sm:text-4xl">
          Endulza tus momentos
        </p>
        <p className="mt-2 text-sm font-semibold text-[var(--tinta)]/80">
          {BUSINESS.tagline}
        </p>

        <div
          aria-hidden="true"
          className="sg-heart-beat mt-5 text-[var(--rosa-fuerte)]"
        >
          <Heart className="h-7 w-7 fill-current" />
        </div>

        <button
          type="button"
          onClick={dismiss}
          className="mt-7 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--rosa-cta)] px-8 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-[var(--rosa-fuerte)]"
        >
          Entrar al menú
        </button>
      </div>
    </div>
  );
}
