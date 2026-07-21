import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface UserSession {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'customer' | 'admin' | 'buyer' | 'seller';
  status?: string;
  avatar?: string;
  balance?: number; // INR
  points?: number; // Vault Points
  kycStatus?: 'unverified' | 'pending' | 'approved' | 'rejected';
  linkedUpi?: string;
  twoFactorEnabled?: boolean;
}

interface AuthState {
  user: UserSession | null;
  loading: boolean;
  initialized: boolean;
  setUser: (user: UserSession | null) => void;
  checkAuth: () => Promise<void>;
  logout: () => Promise<void>;
  login: (role: 'buyer' | 'seller' | 'admin') => void; // Legacy demo helper
  setKycStatus: (status: 'unverified' | 'pending' | 'approved' | 'rejected') => void;
  linkUpi: (upi: string) => void;
  addPoints: (amount: number) => void;
  updateBalance: (amount: number) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      loading: false,
      initialized: false,

      setUser: (user) => set({ user }),

      checkAuth: async () => {
        set({ loading: true });
        try {
          const res = await fetch('/api/auth/me');
          const data = await res.json();
          if (data.success && data.user) {
            set({ user: data.user, loading: false, initialized: true });
          } else {
            set({ user: null, loading: false, initialized: true });
          }
        } catch {
          set({ user: null, loading: false, initialized: true });
        }
      },

      logout: async () => {
        try {
          await fetch('/api/auth/logout', { method: 'POST' });
        } catch (e) {
          console.error('Logout error:', e);
        } finally {
          set({ user: null });
        }
      },

      // Demo legacy login helper
      login: (role) => {
        const demoUsers: Record<string, UserSession> = {
          buyer: {
            id: 'usr-buyer',
            name: 'Abhishek Sharma',
            email: 'customer@vaultx.com',
            role: 'customer',
            balance: 75000,
            points: 120,
            kycStatus: 'unverified',
            twoFactorEnabled: false
          },
          seller: {
            id: 'usr-seller',
            name: 'Mortal Pro',
            email: 'mortal@vaultx.com',
            role: 'customer',
            balance: 15400,
            points: 450,
            kycStatus: 'approved',
            twoFactorEnabled: true
          },
          admin: {
            id: 'usr-admin-01',
            name: 'VAULT-X Master Admin',
            email: 'admin@vaultx.com',
            role: 'admin',
            balance: 1250000,
            points: 1000,
            kycStatus: 'approved',
            twoFactorEnabled: true
          }
        };
        set({ user: demoUsers[role] || demoUsers.buyer });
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
          return { user: { ...state.user, points: (state.user.points || 0) + amount } };
        });
      },

      updateBalance: (amount) => {
        set((state) => {
          if (!state.user) return state;
          return { user: { ...state.user, balance: (state.user.balance || 0) + amount } };
        });
      },
    }),
    {
      name: 'vault-x-auth',
    }
  )
);
