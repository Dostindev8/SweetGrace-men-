/**
 * Mapa de imágenes del catálogo (27 productos). WebP; next/image genera srcset AVIF/WebP.
 * Nunca se usan ilustraciones SVG ni fotos descargadas sin licencia.
 *
 * kind:
 *  - "real"       → foto real de la dueña (hoja de productos / arte oficial)
 *  - "generated"  → foto generada con IA (pendiente de aprobación de la dueña)
 *  - "placeholder"→ marcador elegante (no se usa actualmente)
 * Ver IMAGENES.md.
 */
export type ProductImageKind = "real" | "generated" | "placeholder";

export type ProductImageAsset = {
  src: string;
  fallbackSrc?: string;
  alt: string;
  width: number;
  height: number;
  kind?: ProductImageKind;
  /** "contain" para recortes con fondo transparente, "cover" para fotos completas. */
  fit?: "contain" | "cover";
};

const PRODUCTOS = "/images/productos";

export const HERO_IMAGE: ProductImageAsset = {
  src: `${PRODUCTOS}/hero-cheesecake-fresa.webp`,
  fallbackSrc: `${PRODUCTOS}/hero-cheesecake-fresa.png`,
  alt: "Cheesecake tradicional de Sweet Grace con salsa y fresas frescas sobre plato blanco",
  width: 400,
  height: 400,
  kind: "real",
  fit: "contain",
};

export const PROMO_FLAN_IMAGE: ProductImageAsset = {
  src: `${PRODUCTOS}/flan.webp`,
  fallbackSrc: `${PRODUCTOS}/flan.png`,
  alt: "Flan de leche suave con caramelo ámbar sobre plato blanco",
  width: 520,
  height: 250,
  kind: "real",
  fit: "contain",
};

export const BACKGROUND_MESH = {
  src: "/images/backgrounds/manchas-pastel.webp",
  fallbackSrc: "/images/backgrounds/manchas-pastel.png",
} as const;

/** Productos destacados (orden de la portada del mockup aprobado) */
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

function real(file: string, alt: string): ProductImageAsset {
  return {
    src: `${PRODUCTOS}/${file}.webp`,
    fallbackSrc: `${PRODUCTOS}/${file}.png`,
    alt,
    width: 600,
    height: 600,
    kind: "real",
    fit: "contain",
  };
}

function photo(
  file: string,
  alt: string,
  kind: ProductImageKind = "generated"
): ProductImageAsset {
  return {
    src: `${PRODUCTOS}/${file}.webp`,
    alt,
    width: 800,
    height: 800,
    kind,
    fit: "cover",
  };
}

/** productId → imagen. Debe existir una entrada por cada producto de CATALOG (hay test). */
export const PRODUCT_IMAGES: Record<string, ProductImageAsset> = {
  // Cheesecakes
  "cheesecake-tradicional": real(
    "cheesecake-tradicional",
    "Cheesecake tradicional con salsa de fresa y fresas frescas"
  ),
  "cheesecake-oreo": real(
    "cheesecake-oreo",
    "Cheesecake de Oreo con base de galleta de chocolate y trozos de Oreo"
  ),
  "cheesecake-peanut-butter": real(
    "cheesecake-peanut-butter",
    "Cheesecake de peanut butter con cobertura de maní glaseado"
  ),
  "pecan-pie-cheesecake": real(
    "cheesecake-pecan-pie",
    "Pecan Pie Cheesecake con nueces pecanas glaseadas y caramelo"
  ),

  // Brownies y Fondant
  brownies: real("brownies", "Torre de brownies de chocolate fudgy de Sweet Grace"),
  "fondant-de-chocolate": real(
    "fondant-chocolate",
    "Fondant de chocolate con nueces, textura densa y húmeda"
  ),

  // Otros postres
  "lemon-pie": real(
    "lemon-pie",
    "Rebanada de Lemon Pie con crema de limón, merengue y ralladura de lima"
  ),
  quesillo: real("quesillo", "Porción de quesillo con cobertura de caramelo dorado"),
  "jalea-de-batata": photo(
    "jalea-de-batata",
    "Jalea de batata de color caramelo oscuro con una porción cortada y ramas de canela"
  ),
  "dulce-de-leche-cortada": photo(
    "dulce-de-leche-cortada",
    "Dulce de leche cortada en porciones sobre un plato blanco con canela"
  ),

  // Bizcochos
  "carrot-cake-tradicional": photo(
    "carrot-cake-tradicional",
    "Carrot cake tradicional sin cobertura, con una porción cortada y migas anaranjadas"
  ),
  "carrot-cake-con-nueces": photo(
    "carrot-cake-con-nueces",
    "Carrot cake con nueces visibles por encima y en el interior"
  ),
  "carrot-cake-con-nueces-y-cream-cheese": photo(
    "carrot-cake-con-nueces-y-cream-cheese",
    "Carrot cake con nueces y abundante cobertura de cream cheese"
  ),
  "matilda-cake": photo(
    "matilda-cake",
    "Matilda cake de chocolate oscuro con ganache brillante y capas húmedas"
  ),
  "christmas-cherry-chocolate-cake": photo(
    "christmas-cherry-chocolate-cake",
    "Bizcocho navideño de chocolate con cerezas rojas y hojas de acebo"
  ),
  "rum-cake-borracho": photo(
    "rum-cake-borracho",
    "Bizcocho borracho con glaseado de ron brillante y miga húmeda"
  ),

  // Flanes
  "flan-tradicional-de-leche": photo(
    "flan-tradicional-de-leche",
    "Flan tradicional de leche con caramelo ámbar sobre plato blanco"
  ),
  "flan-chocolate": photo(
    "flan-chocolate",
    "Flan de chocolate oscuro y brillante sobre plato blanco"
  ),
  "flan-pumpkin": photo(
    "flan-pumpkin",
    "Flan de pumpkin color calabaza con canela y caramelo"
  ),
  "flan-batata": photo(
    "flan-batata",
    "Flan de batata dorado con una porción cortada y caramelo"
  ),
  "flan-coco": photo(
    "flan-coco",
    "Flan de coco con caramelo y hojuelas de coco tostado"
  ),
  "maple-flan": photo(
    "maple-flan",
    "Maple flan con glaseado de maple y una hoja decorativa de caramelo"
  ),

  // Galletas
  "polvorones-tradicionales": photo(
    "polvorones-tradicionales",
    "Polvorones tradicionales cubiertos de azúcar glass, uno partido, sobre un plato",
    "real"
  ),
  "polvorones-rellenos-de-guayaba": photo(
    "polvorones-rellenos-de-guayaba",
    "Polvorones rellenos de guayaba, uno partido mostrando el relleno rosado"
  ),
  "copos-de-avena-tradicionales": photo(
    "copos-de-avena-tradicionales",
    "Galletas tradicionales de copos de avena apiladas sobre un plato blanco"
  ),
  "copos-de-avena-con-nueces": photo(
    "copos-de-avena-con-nueces",
    "Galletas de copos de avena con trozos de nuez visibles"
  ),
  "copos-de-avena-con-cacao-nibs": photo(
    "copos-de-avena-con-cacao-nibs",
    "Galletas de copos de avena con cacao nibs visibles"
  ),
};

/** Siempre devuelve la foto propia del producto; HERO_IMAGE solo si el id no existe. */
export function getProductImage(productId: string): ProductImageAsset {
  return PRODUCT_IMAGES[productId] ?? HERO_IMAGE;
}

export function hasDedicatedPhoto(productId: string): boolean {
  return Object.prototype.hasOwnProperty.call(PRODUCT_IMAGES, productId);
}
