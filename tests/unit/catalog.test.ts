import { describe, expect, it } from "vitest";
import { CATEGORIES, CATALOG } from "@/data/catalog";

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
