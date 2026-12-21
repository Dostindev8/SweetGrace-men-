import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CATEGORIES, CATALOG, FULL_CATALOG_SOURCE, getProductById } from "@/data/catalog";
import { PRODUCT_IMAGES } from "@/data/product-images";
import { calculateCartTotal, hydrateCartFromStorage } from "@/lib/cart";
import { calculateOrderTotalsCents, pesosToCents } from "@/lib/money";

describe("Catálogo oficial Sweet Grace (Sección 4)", () => {
  it("contiene exactamente 6 categorías incluyendo Bizcochos", () => {
    expect(CATEGORIES).toHaveLength(6);
    expect(CATEGORIES.map((c) => c.id)).toEqual([
      "cheesecakes",
      "brownies-fondant",
      "otros-postres",
      "bizcochos",
      "flanes",
      "galletas",
    ]);
  });

  it("contiene exactamente 27 productos y 58 variantes", () => {
    expect(CATALOG).toHaveLength(27);
    const totalVariants = CATALOG.reduce((acc, p) => acc + p.variants.length, 0);
    expect(totalVariants).toBe(58);
  });

  it("mantiene la suma exacta de todos los precios del catálogo (snapshot = 64300)", () => {
    const sum = CATALOG.reduce(
      (acc, product) =>
        acc + product.variants.reduce((vAcc, v) => vAcc + v.price, 0),
      0
    );
    expect(sum).toBe(64300);
  });

  it("tiene exactamente 3 productos marcados como De temporada", () => {
    const seasonal = CATALOG.filter((p) => p.seasonal === true);
    expect(seasonal).toHaveLength(3);
    expect(seasonal.map((p) => p.id)).toEqual([
      "pecan-pie-cheesecake",
      "rum-cake-borracho",
      "maple-flan",
    ]);
  });

  it("todos los precios son enteros positivos > 0", () => {
    for (const product of CATALOG) {
      expect(product.variants.length).toBeGreaterThan(0);
      for (const variant of product.variants) {
        expect(Number.isInteger(variant.price)).toBe(true);
        expect(variant.price).toBeGreaterThan(0);
      }
    }
  });

  it("todos los IDs de productos y variantes son únicos y kebab-case sin tildes", () => {
    const kebabRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
    const productIds = new Set<string>();

    for (const product of CATALOG) {
      expect(product.id).toMatch(kebabRegex);
      expect(productIds.has(product.id)).toBe(false);
      productIds.add(product.id);

      const variantIds = new Set<string>();
      for (const variant of product.variants) {
        expect(variant.id).toMatch(kebabRegex);
        expect(variantIds.has(variant.id)).toBe(false);
        variantIds.add(variant.id);
      }
    }
  });

  it("no incluye presentaciones inexistentes (—)", () => {
    const pecan = CATALOG.find((p) => p.id === "pecan-pie-cheesecake");
    expect(pecan?.variants.map((v) => v.label)).toEqual(["Entero"]);

    const dulceLeche = CATALOG.find((p) => p.id === "dulce-de-leche-cortada");
    expect(dulceLeche?.variants.map((v) => v.label)).toEqual([
      "Media docena",
      "Docena",
    ]);

    const maple = CATALOG.find((p) => p.id === "maple-flan");
    expect(maple?.variants.map((v) => v.label)).toEqual(["Entero"]);
  });
});

describe("Catálogo completo: auditoría de la lista oficial (Fase 6)", () => {
  const sumByCategory = (category: string) =>
    CATALOG.filter((p) => p.category === category).reduce(
      (acc, p) => acc + p.variants.reduce((s, v) => s + v.price, 0),
      0
    );

  it("suma de precios por categoría coincide con la lista oficial", () => {
    expect(sumByCategory("cheesecakes")).toBe(15200);
    expect(sumByCategory("otros-postres")).toBe(10200);
    expect(sumByCategory("flanes")).toBe(17800);
    expect(sumByCategory("brownies-fondant")).toBe(3600);
    expect(sumByCategory("bizcochos")).toBe(15450);
    expect(sumByCategory("galletas")).toBe(2050);
  });

  it("todos los productos oficiales están disponibles en el menú", () => {
    expect(FULL_CATALOG_SOURCE).toHaveLength(27);
    expect(CATALOG).toHaveLength(27);
    expect(CATALOG.every((p) => p.available)).toBe(true);
  });

  it("cada producto tiene imagen propia que existe en disco, con alt y WebP < 150 KB", () => {
    for (const product of CATALOG) {
      expect(PRODUCT_IMAGES[product.id], `sin imagen: ${product.id}`).toBeDefined();
      expect(product.image.alt.length).toBeGreaterThan(10);
      const file = path.join(process.cwd(), "public", product.image.src.replace(/^\//, ""));
      expect(fs.existsSync(file), `no existe ${product.image.src}`).toBe(true);
      const size = fs.statSync(file).size;
      expect(size).toBeGreaterThan(0);
      expect(size, `${product.image.src} pesa ${Math.round(size / 1024)} KB`).toBeLessThan(
        150 * 1024
      );
    }
  });

  it("no hay dos productos con la misma imagen (variantes distinguibles)", () => {
    const sources = CATALOG.map((p) => p.image.src);
    expect(new Set(sources).size).toBe(sources.length);
  });

  it("Caso A: 2 docenas de galletas + flan de coco entero = RD$ 2,000 (delivery 2,300 · pickup 2,000)", () => {
    const items = [
      { productId: "polvorones-tradicionales", variantId: "docena", quantity: 1 },
      { productId: "copos-de-avena-con-cacao-nibs", variantId: "docena", quantity: 1 },
      { productId: "flan-coco", variantId: "entero", quantity: 1 },
    ];
    const subtotal = calculateCartTotal(items);
    expect(subtotal).toBe(2000);
    const delivery = calculateOrderTotalsCents(pesosToCents(subtotal), true);
    expect(delivery.totalCents).toBe(230000);
    expect(delivery.depositCents).toBe(115000);
    expect(delivery.balanceCents).toBe(115000);
    const pickup = calculateOrderTotalsCents(pesosToCents(subtotal), false);
    expect(pickup.totalCents).toBe(200000);
    expect(pickup.depositCents).toBe(100000);
    expect(pickup.balanceCents).toBe(100000);
  });

  it("Caso B: flan tradicional entero con delivery = RD$ 1,250 (625 / 625)", () => {
    const subtotal = calculateCartTotal([
      { productId: "flan-tradicional-de-leche", variantId: "entero", quantity: 1 },
    ]);
    expect(subtotal).toBe(950);
    const totals = calculateOrderTotalsCents(pesosToCents(subtotal), true);
    expect(totals.totalCents).toBe(125000);
    expect(totals.depositCents).toBe(62500);
    expect(totals.balanceCents).toBe(62500);
  });

  it("un carrito guardado con precios viejos se recalcula desde el catálogo", () => {
    const stored = JSON.stringify({
      version: 1,
      items: [
        { productId: "flan-coco", variantId: "entero", quantity: 2, price: 1 },
        { productId: "producto-inexistente", variantId: "docena", quantity: 1 },
      ],
    });
    const { items } = hydrateCartFromStorage(stored);
    expect(items).toHaveLength(1);
    expect(calculateCartTotal(items)).toBe(2400);
    expect(getProductById("flan-coco")?.variants.find((v) => v.id === "entero")?.price).toBe(1200);
  });
});