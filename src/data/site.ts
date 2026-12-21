/**
 * Single source of truth for Sweet Grace public contact & brand links.
 * Env overrides for deploy; never invent social URLs.
 */

const DEFAULT_WHATSAPP_E164 = "18295486906";
const DEFAULT_SITE_URL = "https://sweet-grace-postres.vercel.app";

const envWhatsApp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "");
const envSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

export const SITE = {
  name: "Sweet Grace",
  businessName: "Sweet Grace SDQ | Postres & Recetas Tradicionales",
  seoTitle: "Sweet Grace SDQ | Postres & Recetas Tradicionales",
  tagline: "Postres hechos para endulzar momentos",
  owner: "Grace Estepan",
  instagramBio:
    "Deliciosos postres hechos con recetas con el sabor clásico y tradicional de la abuela!",
  address: "C. P.º de los Locutores 55, Ensanche Quisqueya, Santo Domingo 10145",
  addressShort: "C. P.º de los Locutores 55, Ensanche Quisqueya, Santo Domingo",
  city: "Santo Domingo",
  /** Empty = not yet published; never invent opening hours. */
  schedule: "",
  whatsappE164:
    envWhatsApp && envWhatsApp.length >= 10 ? envWhatsApp : DEFAULT_WHATSAPP_E164,
  whatsappDisplay: "+1 (829) 548-6906",
  siteUrl: envSiteUrl && envSiteUrl.startsWith("http") ? envSiteUrl : DEFAULT_SITE_URL,
  currency: "RD$",
  instagramHandle: "sweetgracesdq",
  /** Verified Instagram — only real social URL we have */
  instagramUrl: "https://www.instagram.com/sweetgracesdq/",
  instagramDm: "https://ig.me/m/sweetgracesdq",
  logicCodeSpot: {
    name: "Logic Code Spot",
    url: "https://www.logicodespot.com/",
    logoSrc: "/images/brand/logo-logic-code-spot.webp",
    logoFallback: "/images/brand/logo-logic-code-spot.png",
  },
  brand: {
    logoSrc: "/images/brand/logo-sweet-grace.webp",
    logoPng: "/images/brand/logo-sweet-grace.png",
    logo512: "/images/brand/logo-sweet-grace-512.png",
    logo256: "/images/brand/logo-sweet-grace-256.png",
    ogImage: "/images/brand/og-sweet-grace.jpg",
  },
  intro: {
    kitchenSrc: "/images/intro/intro-kitchen.webp",
    kitchenFallback: "/images/intro/intro-kitchen.jpg",
    kitchenSrcSetWebp:
      "/images/intro/intro-kitchen-375.webp 375w, /images/intro/intro-kitchen-768.webp 768w, /images/intro/intro-kitchen-1440.webp 1440w",
    kitchenSrcSetJpg:
      "/images/intro/intro-kitchen-375.jpg 375w, /images/intro/intro-kitchen-768.jpg 768w, /images/intro/intro-kitchen-1440.jpg 1440w",
    emblemSrc: "/images/intro/intro-emblem.webp",
    emblemFallback: "/images/intro/intro-emblem.png",
    sessionKey: "sweetgrace-intro-seen-v5",
  },
  features: {
    showChristmasCollection: false,
    /** Mockup aprobado: franja Compra Segura / Entrega Rápida / Hecho con Amor */
    showTrustClaims: true,
  },
} as const;

export type SiteConfig = typeof SITE;

/** Google Maps search URL for staff to share the pickup location after confirmation. */
export function getStoreMapsUrl(
  address: string = SITE.addressShort
): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}
