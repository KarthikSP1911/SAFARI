import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface User {
  id: number;
  username: string;
  email: string;
  role: string;
  phone: string;
  address: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  // The JWT itself lives only in localStorage under 'jwtToken' (read by the
  // axios interceptor in lib/api.ts) - it is not duplicated in this store.
  setAuth: (user: User) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      setAuth: (user) => set({ user, isAuthenticated: true }),
      logout: () => {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('jwtToken');
          localStorage.removeItem('username');
        }
        set({ user: null, isAuthenticated: false });
      },
    }),
    {
      name: 'safari-auth-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
