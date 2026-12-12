import { countItems } from "@/lib/cart/lines";
import type { AppState } from "./types";

export const selectCartLines = (state: AppState) =>
  state.user ? state.userCart : state.guestCart;

export const selectCartCount = (state: AppState) =>
  countItems(selectCartLines(state));

export const selectWishlist = (state: AppState) =>
  state.user ? state.userWishlist : state.guestWishlist;
