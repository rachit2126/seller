import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: 'buyer' | 'seller' | 'admin';
  balance: number; // INR
  points: number; // Vault Points
  kycStatus: 'unverified' | 'pending' | 'approved' | 'rejected';
  linkedUpi?: string;
  twoFactorEnabled: boolean;
}

interface AuthState {
  user: UserSession | null;
  otpPending: boolean;
  login: (role: 'buyer' | 'seller' | 'admin') => void;
  logout: () => void;
  setKycStatus: (status: 'unverified' | 'pending' | 'approved' | 'rejected') => void;
  linkUpi: (upi: string) => void;
  addPoints: (amount: number) => void;
  updateBalance: (amount: number) => void;
  toggle2FA: () => void;
  setOtpPending: (pending: boolean) => void;
}

const DEFAULT_USERS: Record<'buyer' | 'seller' | 'admin', UserSession> = {
  buyer: {
    id: 'usr-buyer',
    name: 'Karan Sharma',
    email: 'karan@vaultx.com',
    role: 'buyer',
    balance: 75000,
    points: 120,
    kycStatus: 'unverified',
    twoFactorEnabled: false
  },
  seller: {
    id: 'usr-seller',
    name: 'Mortal Pro',
    email: 'mortal@vaultx.com',
    role: 'seller',
    balance: 15400,
    points: 450,
    kycStatus: 'approved',
    linkedUpi: 'mortal@okaxis',
    twoFactorEnabled: true
  },
  admin: {
    id: 'usr-admin',
    name: 'VAULT-X Master',
    email: 'admin@vaultx.com',
    role: 'admin',
    balance: 1250000,
    points: 1000,
    kycStatus: 'approved',
    linkedUpi: 'vaultx@oksbi',
    twoFactorEnabled: true
  }
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: DEFAULT_USERS.buyer, // Default to a buyer
      otpPending: false,

      login: (role) => {
        set({ user: DEFAULT_USERS[role], otpPending: false });
      },

      logout: () => {
        set({ user: null, otpPending: false });
      },

      setKycStatus: (status) => {
        set((state) => {
          if (!state.user) return state;
          return { user: { ...state.user, kycStatus: status } };
        });
      },

      linkUpi: (upi) => {
        set((state) => {
          if (!state.user) return state;
          return { user: { ...state.user, linkedUpi: upi } };
        });
      },

      addPoints: (amount) => {
        set((state) => {
          if (!state.user) return state;
          return { user: { ...state.user, points: state.user.points + amount } };
        });
      },

      updateBalance: (amount) => {
        set((state) => {
          if (!state.user) return state;
          return { user: { ...state.user, balance: state.user.balance + amount } };
        });
      },

      toggle2FA: () => {
        set((state) => {
          if (!state.user) return state;
          return { user: { ...state.user, twoFactorEnabled: !state.user.twoFactorEnabled } };
        });
      },

      setOtpPending: (pending) => set({ otpPending: pending })
    }),
    {
      name: 'vault-x-auth'
    }
  )
);
