/**
 * ===================================================
 * MODULE : Auth Store
 * PURPOSE :
 * Global state management for authentication.
 *
 * RESPONSIBILITY :
 * - Store user profile
 * - Store authentication status
 * - Actions to set/clear user data
 * ===================================================
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { User } from "@/types";
import Cookies from "js-cookie";

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Actions
  setUser: (user: User) => void;
  setLoading: (isLoading: boolean) => void;
  logout: () => void;
  checkAuth: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: true,

      setUser: (user) => set({ user, isAuthenticated: true, isLoading: false }),
      
      setLoading: (isLoading) => set({ isLoading }),
      
      logout: () => {
        Cookies.remove("accessToken");
        Cookies.remove("refreshToken");
        set({ user: null, isAuthenticated: false, isLoading: false });
      },

      checkAuth: () => {
        const token = Cookies.get("accessToken");
        const isAuthenticated = !!token;
        if (!isAuthenticated && get().isAuthenticated) {
          set({ user: null, isAuthenticated: false });
        }
        return isAuthenticated;
      },
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
);
