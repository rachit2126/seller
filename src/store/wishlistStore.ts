import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface WishlistState {
  items: string[]; // Account IDs
  wishlist: string[]; // Alias for items
  toggleWishlist: (id: string) => void;
  removeItem: (id: string) => void;
  isInWishlist: (id: string) => boolean;
  clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      get wishlist() {
        return get().items;
      },
      toggleWishlist: (id) => {
        set((state) => {
          const exists = state.items.includes(id);
          const newItems = exists ? state.items.filter((item) => item !== id) : [...state.items, id];
          return { items: newItems, wishlist: newItems };
        });
      },
      removeItem: (id) => {
        set((state) => {
          const newItems = state.items.filter((item) => item !== id);
          return { items: newItems, wishlist: newItems };
        });
      },
      isInWishlist: (id) => {
        return get().items.includes(id);
      },
      clearWishlist: () => set({ items: [], wishlist: [] })
    }),
    {
      name: 'vault-x-wishlist'
    }
  )
);
