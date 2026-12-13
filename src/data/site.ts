/**
 * Single source of truth for Sweet Grace public contact & brand links.
 * Env overrides for deploy; never invent social URLs.
 */

const DEFAULT_WHATSAPP_E164 = "18297557737";
const DEFAULT_EMAIL = "graceestepan.tm@gmail.com";
const DEFAULT_SITE_URL = "https://sweet-grace-postres.vercel.app";

const envWhatsApp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "");
const envEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim();
const envSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

export const SITE = {
  name: "Sweet Grace",
  tagline: "Postres hechos para endulzar momentos",
  owner: "Grace Estepan",
  instagramBio:
    "Deliciosos postres hechos con recetas con el sabor clásico y tradicional de la abuela!",
  whatsappE164:
    envWhatsApp && envWhatsApp.length >= 10 ? envWhatsApp : DEFAULT_WHATSAPP_E164,
  whatsappDisplay: "+1 (829) 755-7737",
  email: envEmail && envEmail.includes("@") ? envEmail : DEFAULT_EMAIL,
  siteUrl: envSiteUrl && envSiteUrl.startsWith("http") ? envSiteUrl : DEFAULT_SITE_URL,
  currency: "RD$",
  instagramHandle: "sweetgracesdq",
  /** Verified Instagram — only real social URL we have */
  instagramUrl: "https://www.instagram.com/sweetgracesdq/",
  instagramDm: "https://ig.me/m/sweetgracesdq",
  /** Unknown real URLs — keep disabled in UI; do not invent */
  facebookUrl: null as string | null,
  tiktokUrl: null as string | null,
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
    emblemSrc: "/images/intro/intro-emblem.webp",
    emblemFallback: "/images/intro/intro-emblem.png",
  },
  features: {
    showChristmasCollection: false,
    /** Mockup aprobado: franja Compra Segura / Entrega Rápida / Hecho con Amor */
    showTrustClaims: true,
    showUnverifiedSocial: false,
  },
} as const;

export type SiteConfig = typeof SITE;

/** Centralized socials. null = hide in production (never invent URLs). */
export const SOCIAL_LINKS = {
  instagram: SITE.instagramUrl as string | null,
  facebook: SITE.facebookUrl,
  tiktok: SITE.tiktokUrl,
} as const;
