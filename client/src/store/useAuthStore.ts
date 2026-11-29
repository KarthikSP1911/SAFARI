import { useSyncExternalStore } from 'react';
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

/**
 * True once the persisted session has been read from localStorage *and* the
 * component is rendering with client state. On a direct page load (refresh,
 * bookmark, shared link) the first client render reuses the server snapshot,
 * where `isAuthenticated` is always false; auth guards must wait for this
 * before redirecting, or every refresh of a protected page logs the user out.
 */
export function useAuthHydrated(): boolean {
  return useSyncExternalStore(
    (onChange) => useAuthStore.persist.onFinishHydration(onChange),
    () => useAuthStore.persist.hasHydrated(),
    () => false,
  );
}
