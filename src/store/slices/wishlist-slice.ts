import type { StateCreator } from "zustand";
import type { AppState, AppStateMiddlewares } from "../types";

export type WishlistSlice = {
  guestWishlist: string[];
  userWishlist: string[];
  toggleWishlist: (productId: string) => void;
  setUserWishlist: (productIds: string[]) => void;
  clearGuestWishlist: () => void;
};

const toggle = (ids: string[], id: string) =>
  ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];

export const createWishlistSlice: StateCreator<
  AppState,
  AppStateMiddlewares,
  [],
  WishlistSlice
> = (set) => ({
  guestWishlist: [],
  userWishlist: [],
  toggleWishlist: (productId) =>
    set((state) =>
      state.user
        ? { userWishlist: toggle(state.userWishlist, productId) }
        : { guestWishlist: toggle(state.guestWishlist, productId) },
    ),
  setUserWishlist: (userWishlist) => set({ userWishlist }),
  clearGuestWishlist: () => set({ guestWishlist: [] }),
});
