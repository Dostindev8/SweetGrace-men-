"use client";

import { create } from "zustand";
import {
  addCartItem,
  clearCartItems,
  hydrateCartFromStorage,
  removeCartItem,
  updateCartItemQuantity,
} from "@/lib/cart";
import type { PersistedCart, PersistedCartItem } from "@/lib/schema";

export const CART_STORAGE_KEY = "sweetgrace-cart-v1";

type ToastMessage = {
  id: number;
  text: string;
};

type CartStoreState = {
  items: PersistedCartItem[];
  hydrated: boolean;
  isDrawerOpen: boolean;
  discardedNotice: number;
  toast: ToastMessage | null;
  hydrate: () => void;
  addItem: (productId: string, variantId: string, quantity?: number) => void;
  updateQuantity: (
    productId: string,
    variantId: string,
    quantity: number
  ) => void;
  removeItem: (productId: string, variantId: string) => void;
  clearCart: () => void;
  openDrawer: () => void;
  closeDrawer: () => void;
  dismissDiscardedNotice: () => void;
  showToast: (text: string) => void;
  clearToast: () => void;
};

function persistItems(items: PersistedCartItem[]): void {
  if (typeof window === "undefined") return;
  try {
    const payload: PersistedCart = { version: 1, items };
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota / private mode errors safely
  }
}

export const useCartStore = create<CartStoreState>((set, get) => ({
  items: [],
  hydrated: false,
  isDrawerOpen: false,
  discardedNotice: 0,
  toast: null,

  hydrate: () => {
    if (typeof window === "undefined") return;
    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(CART_STORAGE_KEY);
    } catch {
      raw = null;
    }

    const result = hydrateCartFromStorage(raw);
    if (result.wasCorrupted || result.discardedCount > 0) {
      persistItems(result.items);
    }
    set({
      items: result.items,
      hydrated: true,
      discardedNotice: result.discardedCount,
    });
  },

  addItem: (productId, variantId, quantity = 1) => {
    const next = addCartItem(get().items, productId, variantId, quantity);
    persistItems(next);
    set({ items: next });
  },

  updateQuantity: (productId, variantId, quantity) => {
    const next = updateCartItemQuantity(
      get().items,
      productId,
      variantId,
      quantity
    );
    persistItems(next);
    set({ items: next });
  },

  removeItem: (productId, variantId) => {
    const next = removeCartItem(get().items, productId, variantId);
    persistItems(next);
    set({ items: next });
  },

  clearCart: () => {
    const next = clearCartItems();
    persistItems(next);
    set({ items: next, discardedNotice: 0 });
  },

  openDrawer: () => set({ isDrawerOpen: true }),
  closeDrawer: () => set({ isDrawerOpen: false }),
  dismissDiscardedNotice: () => set({ discardedNotice: 0 }),

  showToast: (text) => set({ toast: { id: Date.now(), text } }),
  clearToast: () => set({ toast: null }),
}));
