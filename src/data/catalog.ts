import { HERO_IMAGE, PRODUCT_IMAGES, type ProductImageAsset } from "@/data/product-images";

export type VariantLabel =
  | "Media docena"
  | "Docena"
  | "Entero"
  | "Pequeño"
  | "Grande";

export type Variant = {
  id: string;
  label: VariantLabel;
  price: number;
};

export type CategoryId =
  | "cheesecakes"
  | "brownies-fondant"
  | "otros-postres"
  | "bizcochos"
  | "flanes"
  | "galletas";

/** Campos que se editan a mano en CATALOG_SOURCE (ver GUIA-DUEÑA.md). */
export type ProductSource = {
  /** Estable: nunca cambiar (los carritos guardados y WhatsApp dependen de él). */
  id: string;
  name: string;
  category: CategoryId;
  /** Producto de temporada: muestra etiqueta "Temporada". */
  seasonal?: boolean;
  /** false = se oculta del menú y del carrito (p. ej. fuera de temporada). Por defecto true. */
  available?: boolean;
  /** Empty string = pending confirmation; never invent copy */
  nota?: string;
  variants: Variant[];
};

/** Producto completo: imagen (product-images.ts) y disponibilidad ya resueltas. */
export type Product = Omit<ProductSource, "available"> & {
  available: boolean;
  image: ProductImageAsset;
};

export type CategoryMeta = {
  id: CategoryId;
  name: string;
  shortName: string;
  accent: "rosa" | "menta";
  columns: readonly VariantLabel[];
};

export const CATEGORIES: readonly CategoryMeta[] = [
  {
    id: "cheesecakes",
    name: "Cheesecakes",
    shortName: "Cheesecakes",
    accent: "rosa",
    columns: ["Media docena", "Docena", "Entero"],
  },
  {
    id: "brownies-fondant",
    name: "Brownies y Fondant",
    shortName: "Brownies",
    accent: "menta",
    columns: ["Media docena", "Docena"],
  },
  {
    id: "otros-postres",
    name: "Otros Postres",
    shortName: "Otros Postres",
    accent: "menta",
    columns: ["Media docena", "Docena", "Entero"],
  },
  {
    id: "bizcochos",
    name: "Bizcochos",
    shortName: "Bizcochos",
    accent: "rosa",
    columns: ["Pequeño", "Grande"],
  },
  {
    id: "flanes",
    name: "Flanes",
    shortName: "Flanes",
    accent: "rosa",
    columns: ["Media docena", "Docena", "Entero"],
  },
  {
    id: "galletas",
    name: "Galletas",
    shortName: "Galletas",
    accent: "menta",
    columns: ["Docena"],
  },
] as const;

/** Lista oficial (27 productos · 58 precios, RD$). Para precios/productos ver GUIA-DUEÑA.md. */
const CATALOG_SOURCE: readonly ProductSource[] = [
  // 4.1 CHEESECAKES
  {
    id: "cheesecake-tradicional",
    name: "Tradicional",
    category: "cheesecakes",
    variants: [
      { id: "media-docena", label: "Media docena", price: 800 },
      { id: "docena", label: "Docena", price: 1600 },
      { id: "entero", label: "Entero", price: 1600 },
    ],
  },
  {
    id: "cheesecake-oreo",
    name: "Oreo",
    category: "cheesecakes",
    variants: [
      { id: "media-docena", label: "Media docena", price: 900 },
      { id: "docena", label: "Docena", price: 1800 },
      { id: "entero", label: "Entero", price: 1800 },
    ],
  },
  {
    id: "cheesecake-peanut-butter",
    name: "Peanut Butter",
    category: "cheesecakes",
    variants: [
      { id: "media-docena", label: "Media docena", price: 900 },
      { id: "docena", label: "Docena", price: 1800 },
      { id: "entero", label: "Entero", price: 1800 },
    ],
  },
  {
    id: "pecan-pie-cheesecake",
    name: "Pecan Pie Cheesecake",
    category: "cheesecakes",
    seasonal: true,
    /** Asterisco (*) sin explicación confirmada por dueña — no inventar copy */
    nota: "" as const,
    variants: [{ id: "entero", label: "Entero", price: 2200 }],
  },

  // 4.2 BROWNIES Y FONDANT
  {
    id: "brownies",
    name: "Brownies",
    category: "brownies-fondant",
    variants: [
      { id: "media-docena", label: "Media docena", price: 600 },
      { id: "docena", label: "Docena", price: 1200 },
    ],
  },
  {
    id: "fondant-de-chocolate",
    name: "Fondant de Chocolate",
    category: "brownies-fondant",
    variants: [
      { id: "media-docena", label: "Media docena", price: 600 },
      { id: "docena", label: "Docena", price: 1200 },
    ],
  },

  // 4.3 OTROS POSTRES
  {
    id: "lemon-pie",
    name: "Lemon Pie",
    category: "otros-postres",
    variants: [
      { id: "media-docena", label: "Media docena", price: 600 },
      { id: "docena", label: "Docena", price: 1200 },
      { id: "entero", label: "Entero", price: 1200 },
    ],
  },
  {
    id: "quesillo",
    name: "Quesillo",
    category: "otros-postres",
    variants: [
      { id: "media-docena", label: "Media docena", price: 600 },
      { id: "docena", label: "Docena", price: 1200 },
      { id: "entero", label: "Entero", price: 1200 },
    ],
  },
  {
    id: "jalea-de-batata",
    name: "Jalea de Batata",
    category: "otros-postres",
    variants: [
      { id: "media-docena", label: "Media docena", price: 600 },
      { id: "docena", label: "Docena", price: 1200 },
      { id: "entero", label: "Entero", price: 1200 },
    ],
  },
  {
    id: "dulce-de-leche-cortada",
    name: "Dulce de Leche Cortada",
    category: "otros-postres",
    variants: [
      { id: "media-docena", label: "Media docena", price: 400 },
      { id: "docena", label: "Docena", price: 800 },
    ],
  },

  // 4.4 BIZCOCHOS
  {
    id: "carrot-cake-tradicional",
    name: "Carrot Cake Tradicional",
    category: "bizcochos",
    variants: [
      { id: "pequeno", label: "Pequeño", price: 600 },
      { id: "grande", label: "Grande", price: 1200 },
    ],
  },
  {
    id: "carrot-cake-con-nueces",
    name: "Carrot Cake con Nueces",
    category: "bizcochos",
    variants: [
      { id: "pequeno", label: "Pequeño", price: 750 },
      { id: "grande", label: "Grande", price: 1500 },
    ],
  },
  {
    id: "carrot-cake-con-nueces-y-cream-cheese",
    name: "Carrot Cake con Nueces y Cream Cheese",
    category: "bizcochos",
    variants: [
      { id: "pequeno", label: "Pequeño", price: 900 },
      { id: "grande", label: "Grande", price: 1800 },
    ],
  },
  {
    id: "matilda-cake",
    name: "Matilda Cake",
    category: "bizcochos",
    variants: [
      { id: "pequeno", label: "Pequeño", price: 900 },
      { id: "grande", label: "Grande", price: 1800 },
    ],
  },
  {
    id: "christmas-cherry-chocolate-cake",
    name: "Christmas Cherry Chocolate Cake",
    category: "bizcochos",
    variants: [
      { id: "pequeno", label: "Pequeño", price: 1100 },
      { id: "grande", label: "Grande", price: 2200 },
    ],
  },
  {
    id: "rum-cake-borracho",
    name: "Rum Cake (Borracho)",
    category: "bizcochos",
    seasonal: true,
    variants: [
      { id: "pequeno", label: "Pequeño", price: 900 },
      { id: "grande", label: "Grande", price: 1800 },
    ],
  },

  // 4.5 FLANES
  {
    id: "flan-tradicional-de-leche",
    name: "Tradicional de Leche",
    category: "flanes",
    variants: [
      { id: "media-docena", label: "Media docena", price: 600 },
      { id: "docena", label: "Docena", price: 1200 },
      { id: "entero", label: "Entero", price: 950 },
    ],
  },
  {
    id: "flan-chocolate",
    name: "Chocolate",
    category: "flanes",
    variants: [
      { id: "media-docena", label: "Media docena", price: 700 },
      { id: "docena", label: "Docena", price: 1400 },
      { id: "entero", label: "Entero", price: 950 },
    ],
  },
  {
    id: "flan-pumpkin",
    name: "Pumpkin",
    category: "flanes",
    variants: [
      { id: "media-docena", label: "Media docena", price: 800 },
      { id: "docena", label: "Docena", price: 1600 },
      { id: "entero", label: "Entero", price: 1200 },
    ],
  },
  {
    id: "flan-batata",
    name: "Batata",
    category: "flanes",
    variants: [
      { id: "media-docena", label: "Media docena", price: 800 },
      { id: "docena", label: "Docena", price: 1600 },
      { id: "entero", label: "Entero", price: 1200 },
    ],
  },
  {
    id: "flan-coco",
    name: "Coco",
    category: "flanes",
    variants: [
      { id: "media-docena", label: "Media docena", price: 800 },
      { id: "docena", label: "Docena", price: 1600 },
      { id: "entero", label: "Entero", price: 1200 },
    ],
  },
  {
    id: "maple-flan",
    name: "Maple Flan",
    category: "flanes",
    seasonal: true,
    variants: [{ id: "entero", label: "Entero", price: 1200 }],
  },

  // 4.6 GALLETAS
  {
    id: "polvorones-tradicionales",
    name: "Polvorones Tradicionales",
    category: "galletas",
    variants: [{ id: "docena", label: "Docena", price: 350 }],
  },
  {
    id: "polvorones-rellenos-de-guayaba",
    name: "Polvorones rellenos de Guayaba",
    category: "galletas",
    variants: [{ id: "docena", label: "Docena", price: 450 }],
  },
  {
    id: "copos-de-avena-tradicionales",
    name: "Copos de Avena Tradicionales",
    category: "galletas",
    variants: [{ id: "docena", label: "Docena", price: 350 }],
  },
  {
    id: "copos-de-avena-con-nueces",
    name: "Copos de Avena con Nueces",
    category: "galletas",
    variants: [{ id: "docena", label: "Docena", price: 450 }],
  },
  {
    id: "copos-de-avena-con-cacao-nibs",
    name: "Copos de Avena con Cacao Nibs",
    category: "galletas",
    variants: [{ id: "docena", label: "Docena", price: 450 }],
  },
];

/**
 * Catálogo único: menú, carrito, factura y WhatsApp leen de aquí.
 * Los productos con `available: false` se excluyen por completo.
 */
export const CATALOG: readonly Product[] = CATALOG_SOURCE.filter(
  (product) => product.available !== false
).map((product) => ({
  ...product,
  available: true,
  image: PRODUCT_IMAGES[product.id] ?? HERO_IMAGE,
}));

/** Todo el catálogo oficial, incluidos productos ocultos (solo para auditoría/tests). */
export const FULL_CATALOG_SOURCE: readonly ProductSource[] = CATALOG_SOURCE;

export type ChristmasInquiryItem = {
  id: string;
  name: string;
};

export const CHRISTMAS_COLLECTION = {
  title: "Christmas Collection 2026",
  subtitle: "La magia de la Navidad, en cada dulce momento.",
  badge: "Edición navideña limitada · Pedidos anticipados",
  pricedProductIds: [
    "pecan-pie-cheesecake",
    "maple-flan",
    "christmas-cherry-chocolate-cake",
    "carrot-cake-tradicional",
    "carrot-cake-con-nueces",
    "carrot-cake-con-nueces-y-cream-cheese",
  ] as readonly string[],
  inquiryOnlyItems: [
    { id: "christmas-cookie-kits", name: "Christmas Cookie Kits" },
    { id: "gingerbread-house", name: "Gingerbread House" },
  ] as readonly ChristmasInquiryItem[],
} as const;

const productById = new Map<string, Product>(
  CATALOG.map((product) => [product.id, product])
);

export function getProductById(productId: string): Product | undefined {
  return productById.get(productId);
}

export function getVariantById(
  productId: string,
  variantId: string
): { product: Product; variant: Variant } | undefined {
  const product = productById.get(productId);
  if (!product) return undefined;
  const variant = product.variants.find((v) => v.id === variantId);
  if (!variant) return undefined;
  return { product, variant };
}

export function getProductsByCategory(categoryId: CategoryId): Product[] {
  return CATALOG.filter((product) => product.category === categoryId);
}

export function getCategoryDisplayName(categoryId: CategoryId): string {
  const found = CATEGORIES.find((c) => c.id === categoryId);
  return found ? found.name : categoryId;
}

/**
 * Display name for WhatsApp & cart when a product name alone is generic
 * (e.g., "Tradicional" under Cheesecakes -> "Cheesecake Tradicional",
 * "Chocolate" under Flanes -> "Flan Chocolate").
 */
export function getFullProductTitle(product: Product): string {
  if (product.category === "cheesecakes" && !product.name.toLowerCase().includes("cheesecake")) {
    return `Cheesecake ${product.name}`;
  }
  if (product.category === "flanes" && !product.name.toLowerCase().includes("flan")) {
    return `Flan ${product.name}`;
  }
  return product.name;
}
