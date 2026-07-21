import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartAddon {
  id: string;
  name: string;
  price: number;
  description: string;
}

export const AVAILABLE_ADDONS: CartAddon[] = [
  {
    id: 'addon-insurance',
    name: 'Vault-Shield Account Insurance',
    price: 999,
    description: '100% money-back guarantee if the account is reclaimed or banned within 180 days.'
  },
  {
    id: 'addon-express',
    name: 'Express Handover Guarantee',
    price: 499,
    description: 'Guarantees credentials handover and security binding in under 15 minutes.'
  },
  {
    id: 'addon-coaching',
    name: '1-Hour Custom Pro Coaching Session',
    price: 1299,
    description: 'Personal 1v1 tier boosting tips and setting adjustments from a Conqueror tier coach.'
  }
];

interface CartAccount {
  id: string;
  name: string;
  price: number;
  slug: string;
  image: string;
  kd: number;
  rank: string;
}

interface CartState {
  account: CartAccount | null;
  addons: CartAddon[];
  couponCode: string;
  discountPercentage: number;
  setAccount: (account: CartAccount | null) => void;
  addAddon: (addonId: string) => void;
  removeAddon: (addonId: string) => void;
  applyCoupon: (code: string) => boolean;
  clearCart: () => void;
  getTotals: () => {
    subtotal: number;
    addonsTotal: number;
    discount: number;
    total: number;
  };
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      account: null,
      addons: [],
      couponCode: '',
      discountPercentage: 0,

      setAccount: (account) => set({ account, addons: [] }), // Reset addons on new account selection

      addAddon: (addonId) => {
        const addon = AVAILABLE_ADDONS.find(a => a.id === addonId);
        if (!addon) return;
        set((state) => {
          if (state.addons.some(a => a.id === addonId)) return state;
          return { addons: [...state.addons, addon] };
        });
      },

      removeAddon: (addonId) => {
        set((state) => ({
          addons: state.addons.filter(a => a.id !== addonId)
        }));
      },

      applyCoupon: (code) => {
        const cleanedCode = code.toUpperCase().trim();
        if (cleanedCode === 'VAULTX10') {
          set({ couponCode: 'VAULTX10', discountPercentage: 10 });
          return true;
        } else if (cleanedCode === 'FIRST5') {
          set({ couponCode: 'FIRST5', discountPercentage: 5 });
          return true;
        }
        return false;
      },

      clearCart: () => set({ account: null, addons: [], couponCode: '', discountPercentage: 0 }),

      getTotals: () => {
        const state = get();
        const subtotal = state.account ? state.account.price : 0;
        const addonsTotal = state.addons.reduce((sum, a) => sum + a.price, 0);
        const baseSum = subtotal + addonsTotal;
        const discount = Math.round(baseSum * (state.discountPercentage / 100));
        const total = baseSum - discount;

        return {
          subtotal,
          addonsTotal,
          discount,
          total
        };
      }
    }),
    {
      name: 'vault-x-cart'
    }
  )
);
