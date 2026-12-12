const DEFAULT_WHATSAPP_E164 = "18494737963";
const envWhatsApp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "");

export const BUSINESS = {
  name: "Sweet Grace",
  tagline: "Postres hechos para endulzar momentos",
  instagramBio:
    "Deliciosos postres hechos con recetas con el sabor clásico y tradicional de la abuela!",
  owner: "Grace Estepan",
  whatsappE164: envWhatsApp && envWhatsApp.length >= 10 ? envWhatsApp : DEFAULT_WHATSAPP_E164,
  whatsappDisplay: "+1 (849) 473-7963",
  instagramHandle: "sweetgracesdq",
  instagramUrl: "https://www.instagram.com/sweetgracesdq/",
  instagramDm: "https://ig.me/m/sweetgracesdq",
  currency: "RD$",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "https://sweetgrace-rho.vercel.app",
  // Flags de funcionalidad (fácil de apagar sin tocar lógica)
  features: {
    // Oculto para coincidir con el mockup objetivo actual (sin sección navideña visible)
    showChristmasCollection: false,
    // Mockup actual no muestra franja de confianza extendida
    showTrustClaims: false,
    showUnverifiedSocial: false, // Facebook/TikTok eliminados del footer
  },
} as const;
