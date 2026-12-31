import type { StateCreator } from "zustand";
import type { AppState, AppStateMiddlewares } from "../types";

export type WishlistSlice = {
  guestWishlist: string[];
  userWishlist: string[];
  toggleWishlist: (productId: string) => void;
  /** Puts a removed product back in its old place. */
  restoreToWishlist: (productId: string, index: number) => void;
  removeFromWishlist: (productIds: string[]) => void;
  setUserWishlist: (productIds: string[]) => void;
  clearGuestWishlist: () => void;
};

const toggle = (ids: string[], id: string) =>
  ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];

const restore = (ids: string[], id: string, index: number) =>
  ids.includes(id) ? ids : [...ids.slice(0, index), id, ...ids.slice(index)];

/** The list of the visitor: the account's when logged in, the browser's otherwise. */
const change = (
  { user, userWishlist, guestWishlist }: AppState,
  update: (ids: string[]) => string[],
) =>
  user
    ? { userWishlist: update(userWishlist) }
    : { guestWishlist: update(guestWishlist) };

export const createWishlistSlice: StateCreator<
  AppState,
  AppStateMiddlewares,
  [],
  WishlistSlice
> = (set) => ({
  guestWishlist: [],
  userWishlist: [],
  toggleWishlist: (productId) =>
    set((state) => change(state, (ids) => toggle(ids, productId))),
  restoreToWishlist: (productId, index) =>
    set((state) => change(state, (ids) => restore(ids, productId, index))),
  removeFromWishlist: (productIds) =>
    set((state) =>
      change(state, (ids) => ids.filter((id) => !productIds.includes(id))),
    ),
  setUserWishlist: (userWishlist) => set({ userWishlist }),
  clearGuestWishlist: () => set({ guestWishlist: [] }),
});
