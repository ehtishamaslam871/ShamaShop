"use client";

import { create } from "zustand";

export type CartItem = {
  productId: string;
  name: string;
  image: string;
  price: number;
  stock: number;
  quantity: number;
};

type CartState = {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clear: () => void;
};

export const useCartStore = create<CartState>((set) => ({
  items: [],
  addItem: (item, quantity = 1) =>
    set((state) => {
      const existing = state.items.find((i) => i.productId === item.productId);
      if (!existing) {
        return { items: [...state.items, { ...item, quantity }] };
      }

      return {
        items: state.items.map((i) =>
          i.productId === item.productId
            ? { ...i, quantity: Math.min(i.stock, i.quantity + quantity) }
            : i
        ),
      };
    }),
  removeItem: (productId) =>
    set((state) => ({ items: state.items.filter((item) => item.productId !== productId) })),
  updateQuantity: (productId, quantity) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.productId === productId ? { ...item, quantity: Math.max(1, quantity) } : item
      ),
    })),
  clear: () => set({ items: [] }),
}));
