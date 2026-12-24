import { countItems, getLineQuantity } from "@/lib/cart/lines";
import type { CartLine } from "@/types/cart";
import type { AppState } from "./types";

export const selectCartLines = (state: AppState) =>
  state.user ? state.userCart : state.guestCart;

export const selectCartCount = (state: AppState) =>
  countItems(selectCartLines(state));

export const selectCartQuantity = (
  state: AppState,
  line: Omit<CartLine, "quantity">,
) => getLineQuantity(selectCartLines(state), line);

export const selectWishlist = (state: AppState) =>
  state.user ? state.userWishlist : state.guestWishlist;
