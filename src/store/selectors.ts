import { countItems, getLineQuantity } from "@/lib/cart/lines";
import type { CartLineKey } from "@/types/cart";
import type { AppState } from "./types";

export const selectCartLines = ({ user, userCart, guestCart }: AppState) =>
  (user && userCart) || guestCart;

/** Whether the cart in the store is the visitor's real one. An empty cart means nothing before. */
export const selectIsCartReady = ({
  hasHydrated,
  isSessionKnown,
  user,
  userCart,
}: AppState) => hasHydrated && isSessionKnown && (!user || userCart !== null);

export const selectCartCount = (state: AppState) =>
  countItems(selectCartLines(state));

export const selectCartQuantity = (state: AppState, line: CartLineKey) =>
  getLineQuantity(selectCartLines(state), line);

// Kept in the browser for everyone, until the account has its own list (Phase 5).
export const selectWishlist = (state: AppState) => state.guestWishlist;
