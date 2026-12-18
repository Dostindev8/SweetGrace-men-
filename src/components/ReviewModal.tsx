"use client";

import { useEffect, useRef, useState } from "react";
import { ExternalLink, Star, X } from "lucide-react";
import { WhatsAppIcon } from "@/components/BrandIcons";
import { getGoogleReviewUrl, GOOGLE_REPUTATION } from "@/config/reviews.config";
import { SITE } from "@/data/site";
import { buildReviewMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

type ReviewModalProps = {
  open: boolean;
  onClose: () => void;
};

const RATING_LABELS = [
  "",
  "Muy deficiente",
  "Regular",
  "Buena",
  "Muy buena",
  "Excelente",
] as const;

export function ReviewModal({ open, onClose }: ReviewModalProps) {
  const [rating, setRating] = useState<number>(5);
  const [hovered, setHovered] = useState<number>(0);
  const [comment, setComment] = useState("");
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!first || !last) return;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  // Same destination for ALL ratings (1–5) to comply with Google review policies (no gating)
  const googleReviewUrl = getGoogleReviewUrl();
  const whatsappReviewUrl = buildWhatsAppUrl(buildReviewMessage(rating, comment));
  const activeStars = hovered || rating;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-modal-title"
        className="sg-welcome-modal relative w-full max-w-md rounded-3xl border border-[var(--rosa)]/25 bg-white p-6 shadow-2xl"
      >
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="Cerrar ventana de calificación"
          className="absolute top-4 right-4 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--rosa)]/25 bg-[var(--rosa-suave-bg)] text-[var(--tinta)] transition hover:bg-[var(--rosa-suave)]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="pr-10">
          <p className="text-xs font-extrabold tracking-wider text-[var(--rosa-texto)] uppercase">
            {GOOGLE_REPUTATION.label}
          </p>
          <h2
            id="review-modal-title"
            className="mt-1 text-2xl font-extrabold text-[var(--teal-oscuro)]"
          >
            Califica nuestro servicio
          </h2>
          <p className="mt-1 text-sm text-[var(--tinta)]/75">
            Tu opinión nos ayuda a seguir mejorando en {SITE.name}.
          </p>
        </div>

        {/* 5 interactive stars */}
        <div className="mt-5">
          <p className="mb-2 text-xs font-bold text-[var(--tinta)]/70">
            Elige tu calificación:
          </p>
          <div
            role="radiogroup"
            aria-label="Calificación de 1 a 5 estrellas"
            className="flex items-center justify-center gap-1"
            onMouseLeave={() => setHovered(0)}
          >
            {[1, 2, 3, 4, 5].map((value) => {
              const filled = value <= activeStars;
              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={rating === value}
                  aria-label={`${value} ${value === 1 ? "estrella" : "estrellas"} — ${RATING_LABELS[value]}`}
                  onClick={() => setRating(value)}
                  onMouseEnter={() => setHovered(value)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
                      e.preventDefault();
                      setRating((prev) => Math.min(5, prev + 1));
                    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
                      e.preventDefault();
                      setRating((prev) => Math.max(1, prev - 1));
                    }
                  }}
                  className="inline-flex h-12 w-12 items-center justify-center rounded-full transition hover:bg-[var(--rosa-suave-bg)] active:scale-95"
                >
                  <Star
                    className={`h-8 w-8 transition ${
                      filled
                        ? "fill-amber-400 text-amber-500"
                        : "text-[var(--tinta)]/25"
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
          <p className="mt-1 text-center text-xs font-extrabold text-[var(--teal-oscuro)]" aria-live="polite">
            {RATING_LABELS[activeStars]} ({activeStars}/5)
          </p>
        </div>

        {/* Optional comment */}
        <div className="mt-4">
          <label
            htmlFor="review-comment"
            className="mb-1.5 block text-xs font-bold text-[var(--tinta)]"
          >
            Comentario (opcional)
          </label>
          <textarea
            id="review-comment"
            rows={3}
            maxLength={400}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Cuéntanos cómo fue tu experiencia..."
            className="w-full rounded-2xl border border-[var(--rosa)]/30 bg-[var(--rosa-suave-bg)]/50 px-3.5 py-2.5 text-sm text-[var(--tinta)] placeholder:text-[var(--tinta)]/45"
          />
        </div>

        {/* Actions */}
        <div className="mt-5 flex flex-col gap-2.5">
          <a
            href={googleReviewUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="google-review-link"
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[var(--rosa-cta)] px-5 py-3 text-sm font-extrabold text-white shadow-md transition hover:bg-[var(--rosa-fuerte)]"
          >
            <span>Dejar mi reseña en Google</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>

          <a
            href={whatsappReviewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-[var(--whatsapp-cta)]/35 bg-[var(--menta-suave)] px-5 py-2.5 text-sm font-bold text-[var(--menta-fuerte)] transition hover:bg-[var(--menta)]/50"
          >
            <WhatsAppIcon className="h-4 w-4" />
            <span>Enviar comentario por WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
