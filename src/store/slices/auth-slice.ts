import type { StateCreator } from "zustand";
import type { SessionUser } from "@/types/user";
import type { AppState, AppStateMiddlewares } from "../types";

export type AuthSlice = {
  user: SessionUser | null;
  /** False until the server has said whether someone is logged in. */
  isSessionKnown: boolean;
  setUser: (user: SessionUser | null) => void;
  /** Drops the user and the mirror of their cart; what the browser keeps for guests stays. */
  signOut: () => void;
};

const NO_USER_CART = { userCart: null, hasUserCartFailed: false };

export const createAuthSlice: StateCreator<
  AppState,
  AppStateMiddlewares,
  [],
  AuthSlice
> = (set) => ({
  user: null,
  isSessionKnown: false,
  setUser: (user) =>
    set((state) => ({
      user,
      isSessionKnown: true,
      ...(state.user?.id !== user?.id && NO_USER_CART),
    })),
  signOut: () => set({ user: null, isSessionKnown: true, ...NO_USER_CART }),
});
