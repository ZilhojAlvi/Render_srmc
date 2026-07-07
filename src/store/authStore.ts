"use client";

import { create } from "zustand";
import { AuthSession } from "@/types";
import { AuthService, SignupPayload } from "@/services/AuthService";

interface AuthState {
  session: AuthSession | null;
  isLoading: boolean;
  isHydrated: boolean;
  error: string | null;
  hydrate: () => void;
  login: (email: string, password: string) => Promise<AuthSession>;
  signup: (payload: SignupPayload) => Promise<AuthSession>;
  logout: () => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  session: null,
  isLoading: false,
  isHydrated: false,
  error: null,

  hydrate: () => {
    const session = AuthService.getPersistedSession();
    set({ session, isHydrated: true });
  },

  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const session = await AuthService.login(email, password);
      set({ session, isLoading: false });
      return session;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Login failed.";
      set({ isLoading: false, error: message });
      throw err;
    }
  },

  signup: async (payload: SignupPayload) => {
    set({ isLoading: true, error: null });
    try {
      const session = await AuthService.signup(payload);
      set({ session, isLoading: false });
      return session;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Signup failed.";
      set({ isLoading: false, error: message });
      throw err;
    }
  },

  logout: () => {
    AuthService.logout();
    set({ session: null });
  },

  clearError: () => set({ error: null }),
}));
