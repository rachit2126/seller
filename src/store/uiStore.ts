import { create } from 'zustand';
import { AccountListing } from '@/utils/db';

interface UIState {
  isSearchOpen: boolean;
  openSearch: () => void;
  closeSearch: () => void;
  toggleSearch: () => void;

  quickViewAccount: AccountListing | null;
  setQuickViewAccount: (account: AccountListing | null) => void;

  isWishlistOpen: boolean;
  openWishlist: () => void;
  closeWishlist: () => void;
  toggleWishlist: () => void;

  isCompareOpen: boolean;
  openCompare: () => void;
  closeCompare: () => void;

  isSellModalOpen: boolean;
  openSellModal: () => void;
  closeSellModal: () => void;

  isCheckoutOpen: boolean;
  checkoutAccount: AccountListing | null;
  openCheckout: (account?: AccountListing | null) => void;
  closeCheckout: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  isSearchOpen: false,
  openSearch: () => set({ isSearchOpen: true }),
  closeSearch: () => set({ isSearchOpen: false }),
  toggleSearch: () => set((state) => ({ isSearchOpen: !state.isSearchOpen })),

  quickViewAccount: null,
  setQuickViewAccount: (account) => set({ quickViewAccount: account }),

  isWishlistOpen: false,
  openWishlist: () => set({ isWishlistOpen: true }),
  closeWishlist: () => set({ isWishlistOpen: false }),
  toggleWishlist: () => set((state) => ({ isWishlistOpen: !state.isWishlistOpen })),

  isCompareOpen: false,
  openCompare: () => set({ isCompareOpen: true }),
  closeCompare: () => set({ isCompareOpen: false }),

  isSellModalOpen: false,
  openSellModal: () => set({ isSellModalOpen: true }),
  closeSellModal: () => set({ isSellModalOpen: false }),

  isCheckoutOpen: false,
  checkoutAccount: null,
  openCheckout: (account = null) => set({ isCheckoutOpen: true, checkoutAccount: account }),
  closeCheckout: () => set({ isCheckoutOpen: false, checkoutAccount: null }),
}));
