export const BUSINESS = {
  name: "Sweet Grace",
  tagline: "Postres hechos para endulzar momentos",
  instagramBio:
    "Deliciosos postres hechos con recetas con el sabor clásico y tradicional de la abuela!",
  owner: "Grace Estepan",
  whatsappE164: "18494737963",
  whatsappDisplay: "+1 (849) 473-7963",
  instagramHandle: "sweetgracesdq",
  instagramUrl: "https://www.instagram.com/sweetgracesdq/",
  instagramDm: "https://ig.me/m/sweetgracesdq",
  currency: "RD$",
  // Flags de funcionalidad (fácil de apagar sin tocar lógica)
  features: {
    showChristmasCollection: true, // Sección 5
    showTrustClaims: false, // "Compra Segura", "Entrega Rápida" (no verificados)
    showUnverifiedSocial: false, // Facebook/TikTok (URLs no proporcionadas)
  },
} as const;
