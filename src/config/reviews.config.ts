/**
 * Single source of truth for Sweet Grace Google reviews and reputation badge.
 * Never invent testimonials or present static snapshot counts as live data.
 */

export type Testimonial = {
  readonly id: string;
  readonly author: string;
  readonly rating: 1 | 2 | 3 | 4 | 5;
  readonly text: string;
  readonly dateLabel: string;
};

/**
 * Google Business Profile Place ID for "Sweet Grace SDQ | Postres & Recetas Tradicionales".
 * TODO: Pegar el Place ID real de Google para abrir el formulario directo de reseña.
 */
export const GOOGLE_PLACE_ID = "";

const GOOGLE_MAPS_FALLBACK_URL =
  "https://www.google.com/maps/search/?api=1&query=" +
  encodeURIComponent("Sweet Grace SDQ | Postres & Recetas Tradicionales");

/**
 * Direct Google review URL when GOOGLE_PLACE_ID is configured;
 * falls back to Google Maps business search otherwise.
 * All star ratings (1–5) MUST go to this exact same destination (no review gating).
 */
export function getGoogleReviewUrl(placeId: string = GOOGLE_PLACE_ID): string {
  const clean = placeId.trim();
  if (clean.length > 0 && !clean.includes("<") && !clean.includes(">")) {
    return `https://search.google.com/local/writereview?placeid=${encodeURIComponent(clean)}`;
  }
  return GOOGLE_MAPS_FALLBACK_URL;
}

export const GOOGLE_REVIEW_URL = getGoogleReviewUrl();

/**
 * Editable reputation snapshot taken from the Google Business Profile on 2026-12-17.
 * Update manually when the Google rating or review count changes.
 */
export const GOOGLE_REPUTATION = {
  ratingValue: 5.0,
  reviewCount: 26,
  label: "5.0 ★ · 26 opiniones en Google",
  snapshotDate: "2026-12-17",
} as const;

/**
 * Verified customer testimonials (intentionally empty until real quotes are added).
 * TODO: Agregar testimonios reales autorizados por clientes aquí si se desean mostrar.
 */
export const TESTIMONIALS: readonly Testimonial[] = [] as const;
