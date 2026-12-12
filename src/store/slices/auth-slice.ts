import type { StateCreator } from "zustand";
import type { SessionUser } from "@/types/user";
import type { AppState, AppStateMiddlewares } from "../types";

export type AuthSlice = {
  user: SessionUser | null;
  setUser: (user: SessionUser | null) => void;
};

export const createAuthSlice: StateCreator<
  AppState,
  AppStateMiddlewares,
  [],
  AuthSlice
> = (set) => ({
  user: null,
  setUser: (user) => set({ user }),
});
