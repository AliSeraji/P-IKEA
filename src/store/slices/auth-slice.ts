import type { StateCreator } from "zustand";
import type { SessionUser } from "@/types/user";
import type { AppState, AppStateMiddlewares } from "../types";

export type AuthSlice = {
  user: SessionUser | null;
  setUser: (user: SessionUser | null) => void;
  /** Drops the user and their server-mirrored cart/favorites; the guest copies stay. */
  signOut: () => void;
};

export const createAuthSlice: StateCreator<
  AppState,
  AppStateMiddlewares,
  [],
  AuthSlice
> = (set) => ({
  user: null,
  setUser: (user) => set({ user }),
  signOut: () => set({ user: null, userCart: [], userWishlist: [] }),
});
