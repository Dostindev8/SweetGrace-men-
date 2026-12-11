import { getVariantById, type Product, type Variant } from "@/data/catalog";
import {
  MAX_QUANTITY,
  MIN_QUANTITY,
  persistedCartSchema,
  type PersistedCartItem,
} from "@/lib/schema";

export type ResolvedCartItem = {
  productId: string;
  variantId: string;
  quantity: number;
  product: Product;
  variant: Variant;
  unitPrice: number;
  lineTotal: number;
};

export type HydrationResult = {
  items: PersistedCartItem[];
  discardedCount: number;
  wasCorrupted: boolean;
};

export function clampQuantity(quantity: number): number {
  if (!Number.isFinite(quantity)) return MIN_QUANTITY;
  const rounded = Math.trunc(quantity);
  if (rounded < MIN_QUANTITY) return MIN_QUANTITY;
  if (rounded > MAX_QUANTITY) return MAX_QUANTITY;
  return rounded;
}

/**
 * Adds a validated catalog item to the cart, merging quantities when already present.
 * Fail-closed: ignores unknown productId/variantId pairs.
 */
export function addCartItem(
  items: readonly PersistedCartItem[],
  productId: string,
  variantId: string,
  quantity: number = 1
): PersistedCartItem[] {
  if (!getVariantById(productId, variantId)) {
    return [...items];
  }

  const safeDelta = clampQuantity(quantity);
  const existingIndex = items.findIndex(
    (item) => item.productId === productId && item.variantId === variantId
  );

  if (existingIndex === -1) {
    return [...items, { productId, variantId, quantity: safeDelta }];
  }

  return items.map((item, idx) =>
    idx === existingIndex
      ? { ...item, quantity: clampQuantity(item.quantity + safeDelta) }
      : item
  );
}

/**
 * Sets an item's quantity within [1, 99].
 */
export function updateCartItemQuantity(
  items: readonly PersistedCartItem[],
  productId: string,
  variantId: string,
  quantity: number
): PersistedCartItem[] {
  const safeQty = clampQuantity(quantity);
  return items.map((item) =>
    item.productId === productId && item.variantId === variantId
      ? { ...item, quantity: safeQty }
      : item
  );
}

export function removeCartItem(
  items: readonly PersistedCartItem[],
  productId: string,
  variantId: string
): PersistedCartItem[] {
  return items.filter(
    (item) => !(item.productId === productId && item.variantId === variantId)
  );
}

export function clearCartItems(): PersistedCartItem[] {
  return [];
}

/**
 * Resolves persisted items strictly against the in-code catalog.
 * Prices are NEVER read from localStorage; unknown items are silently skipped.
 */
export function resolveCartItems(
  items: readonly PersistedCartItem[]
): ResolvedCartItem[] {
  const resolved: ResolvedCartItem[] = [];

  for (const item of items) {
    const match = getVariantById(item.productId, item.variantId);
    if (!match) continue;

    const quantity = clampQuantity(item.quantity);
    const unitPrice = match.variant.price;
    const lineTotal = unitPrice * quantity;

    resolved.push({
      productId: item.productId,
      variantId: item.variantId,
      quantity,
      product: match.product,
      variant: match.variant,
      unitPrice,
      lineTotal,
    });
  }

  return resolved;
}

/**
 * Computes total amount strictly from the in-code catalog.
 */
export function calculateCartTotal(
  items: readonly PersistedCartItem[]
): number {
  return resolveCartItems(items).reduce((sum, item) => sum + item.lineTotal, 0);
}

export function calculateCartCount(
  items: readonly PersistedCartItem[]
): number {
  return resolveCartItems(items).reduce((sum, item) => sum + item.quantity, 0);
}

/**
 * Hydrates and validates persisted cart JSON from localStorage.
 * Fail-closed: corrupted JSON returns an empty cart; unknown catalog items are discarded.
 */
export function hydrateCartFromStorage(raw: string | null): HydrationResult {
  if (!raw) {
    return { items: [], discardedCount: 0, wasCorrupted: false };
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(raw);
  } catch {
    return { items: [], discardedCount: 0, wasCorrupted: true };
  }

  const parsed = persistedCartSchema.safeParse(parsedJson);
  if (!parsed.success) {
    return { items: [], discardedCount: 0, wasCorrupted: true };
  }

  const validItems: PersistedCartItem[] = [];
  let discardedCount = 0;

  for (const item of parsed.data.items) {
    if (!getVariantById(item.productId, item.variantId)) {
      discardedCount += 1;
      if (process.env.NODE_ENV === "development") {
        console.warn(
          `[SweetGrace] Ítem descartado al hidratar carrito (no existe en catálogo): ${item.productId}/${item.variantId}`
        );
      }
      continue;
    }

    const existing = validItems.find(
      (v) => v.productId === item.productId && v.variantId === item.variantId
    );
    if (existing) {
      existing.quantity = clampQuantity(existing.quantity + item.quantity);
    } else {
      validItems.push({
        productId: item.productId,
        variantId: item.variantId,
        quantity: clampQuantity(item.quantity),
      });
    }
  }

  return {
    items: validItems,
    discardedCount,
    wasCorrupted: false,
  };
}
