import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CompareAccount {
  id: string;
  name: string;
  price: number;
  slug: string;
  image: string;
  level: number;
  rank: string;
  kd: number;
  uc: number;
  mythicSetsCount: number;
  gunSkinsCount: number;
  xsuitsCount: number;
  vehiclesCount: number;
}

interface CompareState {
  items: CompareAccount[];
  addItem: (account: CompareAccount) => boolean;
  removeItem: (id: string) => void;
  isInCompare: (id: string) => boolean;
  clearCompare: () => void;
  clearAll: () => void;
}

export const useCompareStore = create<CompareState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (account) => {
        const currentItems = get().items;
        if (currentItems.some((i) => i.id === account.id)) return true;
        if (currentItems.length >= 4) return false;
        set({ items: [...currentItems, account] });
        return true;
      },
      removeItem: (id) => {
        set((state) => ({
          items: state.items.filter((item) => item.id !== id)
        }));
      },
      isInCompare: (id) => {
        return get().items.some((item) => item.id === id);
      },
      clearCompare: () => set({ items: [] }),
      clearAll: () => set({ items: [] })
    }),
    {
      name: 'vault-x-compare'
    }
  )
);
