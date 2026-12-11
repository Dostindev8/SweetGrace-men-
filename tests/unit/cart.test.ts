import { describe, expect, it } from "vitest";
import {
  addCartItem,
  calculateCartCount,
  calculateCartTotal,
  clearCartItems,
  hydrateCartFromStorage,
  removeCartItem,
  updateCartItemQuantity,
} from "@/lib/cart";

describe("lógica pura del carrito", () => {
  it("agrega un ítem nuevo válido", () => {
    const cart = addCartItem([], "cheesecake-oreo", "media-docena", 1);
    expect(cart).toEqual([
      { productId: "cheesecake-oreo", variantId: "media-docena", quantity: 1 },
    ]);
  });

  it("suma cantidad a un ítem existente", () => {
    let cart = addCartItem([], "cheesecake-oreo", "media-docena", 2);
    cart = addCartItem(cart, "cheesecake-oreo", "media-docena", 3);
    expect(cart).toEqual([
      { productId: "cheesecake-oreo", variantId: "media-docena", quantity: 5 },
    ]);
  });

  it("respeta límites de cantidad entre 1 y 99", () => {
    let cart = addCartItem([], "brownies", "docena", 1);
    cart = updateCartItemQuantity(cart, "brownies", "docena", 0);
    expect(cart[0]?.quantity).toBe(1);

    cart = updateCartItemQuantity(cart, "brownies", "docena", 150);
    expect(cart[0]?.quantity).toBe(99);
  });

  it("elimina un ítem y vacía el carrito", () => {
    let cart = addCartItem([], "brownies", "docena", 1);
    cart = addCartItem(cart, "maple-flan", "entero", 2);
    cart = removeCartItem(cart, "brownies", "docena");
    expect(cart).toHaveLength(1);
    expect(cart[0]?.productId).toBe("maple-flan");

    expect(clearCartItems()).toEqual([]);
  });

  it("calcula el total exclusivamente desde el catálogo con combinación mixta", () => {
    let cart = addCartItem([], "cheesecake-oreo", "media-docena", 3); // 3 * 900 = 2700
    cart = addCartItem(cart, "polvorones-rellenos-de-guayaba", "docena", 2); // 2 * 450 = 900
    cart = addCartItem(cart, "christmas-cherry-chocolate-cake", "grande", 1); // 1 * 2200 = 2200
    expect(calculateCartTotal(cart)).toBe(5800);
    expect(calculateCartCount(cart)).toBe(6);
  });

  it("ignora ítems inexistentes en catálogo al agregar o hidratar (fail-closed)", () => {
    expect(addCartItem([], "producto-inventado", "docena", 1)).toEqual([]);

    const raw = JSON.stringify({
      version: 1,
      items: [
        { productId: "cheesecake-tradicional", variantId: "entero", quantity: 1 },
        { productId: "fantasma", variantId: "docena", quantity: 2 },
        { productId: "pecan-pie-cheesecake", variantId: "media-docena", quantity: 1 },
      ],
    });

    const result = hydrateCartFromStorage(raw);
    expect(result.wasCorrupted).toBe(false);
    expect(result.discardedCount).toBe(2);
    expect(result.items).toEqual([
      { productId: "cheesecake-tradicional", variantId: "entero", quantity: 1 },
    ]);
  });

  it("resetea a carrito vacío sin crashear ante localStorage corrupto", () => {
    const invalidJson = hydrateCartFromStorage("{esto-no-es-json");
    expect(invalidJson).toEqual({
      items: [],
      discardedCount: 0,
      wasCorrupted: true,
    });

    const wrongSchema = hydrateCartFromStorage(
      JSON.stringify({ version: 99, items: "bad" })
    );
    expect(wrongSchema).toEqual({
      items: [],
      discardedCount: 0,
      wasCorrupted: true,
    });
  });
});
