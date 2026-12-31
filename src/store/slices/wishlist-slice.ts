import type { StateCreator } from "zustand";
import type { AppState, AppStateMiddlewares } from "../types";

export type WishlistSlice = {
  guestWishlist: string[];
  toggleWishlist: (productId: string) => void;
  /** Puts a removed product back in its old place. */
  restoreToWishlist: (productId: string, index: number) => void;
  removeFromWishlist: (productIds: string[]) => void;
};

const toggle = (ids: string[], id: string) =>
  ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];

const restore = (ids: string[], id: string, index: number) =>
  ids.includes(id) ? ids : [...ids.slice(0, index), id, ...ids.slice(index)];

export const createWishlistSlice: StateCreator<
  AppState,
  AppStateMiddlewares,
  [],
  WishlistSlice
> = (set) => ({
  guestWishlist: [],
  toggleWishlist: (productId) =>
    set(({ guestWishlist }) => ({
      guestWishlist: toggle(guestWishlist, productId),
    })),
  restoreToWishlist: (productId, index) =>
    set(({ guestWishlist }) => ({
      guestWishlist: restore(guestWishlist, productId, index),
    })),
  removeFromWishlist: (productIds) =>
    set(({ guestWishlist }) => ({
      guestWishlist: guestWishlist.filter((id) => !productIds.includes(id)),
    })),
});
