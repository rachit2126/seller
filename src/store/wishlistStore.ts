import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface WishlistState {
  items: string[]; // Account IDs
  toggleWishlist: (id: string) => void;
  isInWishlist: (id: string) => boolean;
  clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      toggleWishlist: (id) => {
        set((state) => {
          const exists = state.items.includes(id);
          if (exists) {
            return { items: state.items.filter(item => item !== id) };
          } else {
            return { items: [...state.items, id] };
          }
        });
      },
      isInWishlist: (id) => {
        return get().items.includes(id);
      },
      clearWishlist: () => set({ items: [] })
    }),
    {
      name: 'vault-x-wishlist'
    }
  )
);
