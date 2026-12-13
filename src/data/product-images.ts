/**
 * Real product image map (WebP preferred).
 * Never falls back to SVG illustrations for the storefront.
 */
export type ProductImageAsset = {
  src: string;
  fallbackSrc?: string;
  alt: string;
  width: number;
  height: number;
};

const PRODUCTOS = "/images/productos";

export const HERO_IMAGE: ProductImageAsset = {
  src: `${PRODUCTOS}/hero-cheesecake-fresa.webp`,
  fallbackSrc: `${PRODUCTOS}/hero-cheesecake-fresa.png`,
  alt: "Cheesecake tradicional de Sweet Grace con salsa y fresas frescas sobre plato blanco",
  width: 400,
  height: 400,
};

export const PROMO_FLAN_IMAGE: ProductImageAsset = {
  src: `${PRODUCTOS}/flan.webp`,
  fallbackSrc: `${PRODUCTOS}/flan.png`,
  alt: "Flan de leche suave con caramelo ámbar sobre plato blanco",
  width: 520,
  height: 250,
};

export const BACKGROUND_MESH = {
  src: "/images/backgrounds/manchas-pastel.webp",
  fallbackSrc: "/images/backgrounds/manchas-pastel.png",
} as const;

/** Mockup-featured product order (real photos) */
export const FEATURED_PRODUCT_IDS = [
  "cheesecake-tradicional",
  "cheesecake-oreo",
  "cheesecake-peanut-butter",
  "pecan-pie-cheesecake",
  "brownies",
  "fondant-de-chocolate",
  "lemon-pie",
  "quesillo",
] as const;

/** productId → real photo */
export const PRODUCT_IMAGES: Record<string, ProductImageAsset> = {
  "cheesecake-tradicional": {
    src: `${PRODUCTOS}/cheesecake-tradicional.webp`,
    fallbackSrc: `${PRODUCTOS}/cheesecake-tradicional.png`,
    alt: "Cheesecake tradicional con salsa de fresa y fresas frescas",
    width: 600,
    height: 600,
  },
  "cheesecake-oreo": {
    src: `${PRODUCTOS}/cheesecake-oreo.webp`,
    fallbackSrc: `${PRODUCTOS}/cheesecake-oreo.png`,
    alt: "Cheesecake de Oreo con base de galleta de chocolate y trozos de Oreo",
    width: 600,
    height: 600,
  },
  "cheesecake-peanut-butter": {
    src: `${PRODUCTOS}/cheesecake-peanut-butter.webp`,
    fallbackSrc: `${PRODUCTOS}/cheesecake-peanut-butter.png`,
    alt: "Cheesecake de peanut butter con cobertura de maní glaseado",
    width: 600,
    height: 600,
  },
  "pecan-pie-cheesecake": {
    src: `${PRODUCTOS}/cheesecake-pecan-pie.webp`,
    fallbackSrc: `${PRODUCTOS}/cheesecake-pecan-pie.png`,
    alt: "Pecan Pie Cheesecake con nueces pecanas glaseadas y caramelo",
    width: 600,
    height: 600,
  },
  brownies: {
    src: `${PRODUCTOS}/brownies.webp`,
    fallbackSrc: `${PRODUCTOS}/brownies.png`,
    alt: "Torre de brownies de chocolate fudgy de Sweet Grace",
    width: 600,
    height: 600,
  },
  "fondant-de-chocolate": {
    src: `${PRODUCTOS}/fondant-chocolate.webp`,
    fallbackSrc: `${PRODUCTOS}/fondant-chocolate.png`,
    alt: "Fondant de chocolate con nueces, textura densa y húmeda",
    width: 600,
    height: 600,
  },
  "lemon-pie": {
    src: `${PRODUCTOS}/lemon-pie.webp`,
    fallbackSrc: `${PRODUCTOS}/lemon-pie.png`,
    alt: "Rebanada de Lemon Pie con crema de limón, merengue y ralladura de lima",
    width: 600,
    height: 600,
  },
  quesillo: {
    src: `${PRODUCTOS}/quesillo.webp`,
    fallbackSrc: `${PRODUCTOS}/quesillo.png`,
    alt: "Porción de quesillo con cobertura de caramelo dorado",
    width: 600,
    height: 600,
  },
};

/** Category-level real photo fallbacks (no SVG illustrations) */
const CATEGORY_FALLBACK: Record<string, ProductImageAsset> = {
  cheesecakes: PRODUCT_IMAGES["cheesecake-tradicional"]!,
  "brownies-fondant": PRODUCT_IMAGES.brownies!,
  "otros-postres": PRODUCT_IMAGES["lemon-pie"]!,
  bizcochos: PRODUCT_IMAGES["fondant-de-chocolate"]!,
  flanes: PROMO_FLAN_IMAGE,
  galletas: PRODUCT_IMAGES.brownies!,
};

export function getProductImage(
  productId: string,
  categoryId: string
): ProductImageAsset {
  const mapped = PRODUCT_IMAGES[productId];
  if (mapped) return mapped;

  const categoryFallback = CATEGORY_FALLBACK[categoryId];
  if (categoryFallback) {
    return {
      ...categoryFallback,
      alt: `Postre Sweet Grace — ${categoryId.replace(/-/g, " ")}`,
    };
  }

  return HERO_IMAGE;
}

export function hasDedicatedPhoto(productId: string): boolean {
  return Object.prototype.hasOwnProperty.call(PRODUCT_IMAGES, productId);
}
