"use client";

import { useEffect, useId, useRef } from "react";

const MESSAGE =
  "¡Bienvenido a Sweet Grace! 🍰💖\nEstamos a tu orden 🍓✨";

type WelcomeModalProps = {
  open: boolean;
  onClose: () => void;
};

export function WelcomeModal({ open, onClose }: WelcomeModalProps) {
  const titleId = useId();
  const descId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    previousFocus.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const t = window.setTimeout(() => closeRef.current?.focus(), 20);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const root = document.getElementById("sg-welcome-dialog");
      if (!root) return;
      const focusable = root.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;
      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      previousFocus.current?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#1f2a37]/35 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        id="sg-welcome-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="sg-welcome-modal w-full max-w-sm rounded-[22px] border border-[var(--rosa)]/25 bg-white p-6 text-center shadow-[0_18px_40px_rgba(234,118,157,0.28)]"
        onClick={(e) => e.stopPropagation()}
      >
        <p
          id={titleId}
          className="font-script text-3xl leading-snug font-bold text-[var(--teal-oscuro)]"
        >
          ¡Bienvenido a Sweet Grace! 🍰💖
        </p>
        <p
          id={descId}
          className="mt-3 text-base font-semibold text-[var(--tinta)]"
        >
          Estamos a tu orden 🍓✨
        </p>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-[var(--rosa-cta)] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[var(--rosa-fuerte)] active:scale-[0.98]"
        >
          Gracias 💖
        </button>
      </div>
    </div>
  );
}

export function openWelcomeFallback(): void {
  window.alert(MESSAGE);
}
