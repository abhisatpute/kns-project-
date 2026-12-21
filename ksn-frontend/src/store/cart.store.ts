import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem, Product, Combo } from '@/types';

interface CartStore {
  items: CartItem[];
  addProduct: (product: Product, qty?: number, role?: string) => void;
  addCombo: (combo: Combo, customItems?: Product[]) => void;
  removeItem: (index: number) => void;
  updateQty: (index: number, qty: number) => void;
  clearCart: () => void;
  totalItems: () => number;
  subtotal: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],

      addProduct: (product, qty = 1, role = 'customer') => {
        const price = role === 'retailer'
          ? product.prices.wholesale
          : product.prices.special || product.prices.retail;

        set((state) => {
          const existing = state.items.findIndex(
            i => i.product?._id === product._id && !i.isComboItem
          );
          if (existing >= 0) {
            const updated = [...state.items];
            updated[existing] = {
              ...updated[existing],
              quantity: updated[existing].quantity + qty,
              totalPrice: (updated[existing].quantity + qty) * price,
            };
            return { items: updated };
          }
          return {
            items: [...state.items, {
              product,
              name: product.name,
              image: product.thumbnail,
              quantity: qty,
              unitPrice: price,
              totalPrice: price * qty,
              isComboItem: false,
            }],
          };
        });
      },

      addCombo: (combo, customItems) => {
        set((state) => ({
          items: [...state.items, {
            combo,
            name: combo.name,
            image: combo.thumbnail,
            quantity: 1,
            unitPrice: combo.pricing.comboPrice,
            totalPrice: combo.pricing.comboPrice,
            isComboItem: true,
          }],
        }));
      },

      removeItem: (index) =>
        set((state) => ({ items: state.items.filter((_, i) => i !== index) })),

      updateQty: (index, qty) =>
        set((state) => {
          if (qty <= 0) return { items: state.items.filter((_, i) => i !== index) };
          const updated = [...state.items];
          updated[index] = { ...updated[index], quantity: qty, totalPrice: updated[index].unitPrice * qty };
          return { items: updated };
        }),

      clearCart: () => set({ items: [] }),

      totalItems: () => get().items.reduce((s, i) => s + i.quantity, 0),
      subtotal: () => get().items.reduce((s, i) => s + i.totalPrice, 0),
    }),
    { name: 'ksn_cart' }
  )
);
