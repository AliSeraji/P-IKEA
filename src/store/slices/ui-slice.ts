import type { StateCreator } from "zustand";
import type { AppState, AppStateMiddlewares } from "../types";

export type UiSlice = {
  hasHydrated: boolean;
  isCategoryDrawerOpen: boolean;
  setHasHydrated: (value: boolean) => void;
  setCategoryDrawerOpen: (open: boolean) => void;
};

export const createUiSlice: StateCreator<
  AppState,
  AppStateMiddlewares,
  [],
  UiSlice
> = (set) => ({
  hasHydrated: false,
  isCategoryDrawerOpen: false,
  setHasHydrated: (hasHydrated) => set({ hasHydrated }),
  setCategoryDrawerOpen: (isCategoryDrawerOpen) =>
    set({ isCategoryDrawerOpen }),
});
