import type { StateCreator } from "zustand";
import {
  addLine,
  removeLines,
  restoreLine,
  setLineQuantity,
  subtractLines,
} from "@/lib/cart/lines";
import type { CartLine, CartLineKey } from "@/types/cart";
import type { AppState, AppStateMiddlewares } from "../types";

export type CartSlice = {
  /** Kept in the browser. */
  guestCart: CartLine[];
  /** Mirror of the account's cart on the server (`cart-sync.ts`); null until it is loaded. */
  userCart: CartLine[] | null;
  hasUserCartFailed: boolean;
  addToCart: (line: CartLine) => void;
  setCartQuantity: (line: CartLineKey, quantity: number) => void;
  removeFromCart: (lines: CartLineKey[]) => void;
  /** Puts a removed line back in its old place. */
  restoreToCart: (line: CartLine, index: number) => void;
  /** The account's cart from the server, which already has the `merged` lines of the guest cart. */
  receiveUserCart: (lines: CartLine[], merged: CartLine[]) => void;
  setUserCartFailed: (hasFailed: boolean) => void;
};

/**
 * The cart of the visitor: the account's when logged in, the browser's otherwise. Until the
 * account's cart is loaded, changes go to the guest cart too, which is then merged.
 */
const change = (
  { user, userCart, guestCart }: AppState,
  update: (lines: CartLine[]) => CartLine[],
) =>
  user && userCart
    ? { userCart: update(userCart) }
    : { guestCart: update(guestCart) };

export const createCartSlice: StateCreator<
  AppState,
  AppStateMiddlewares,
  [],
  CartSlice
> = (set) => ({
  guestCart: [],
  userCart: null,
  hasUserCartFailed: false,
  addToCart: (line) =>
    set((state) => change(state, (lines) => addLine(lines, line))),
  setCartQuantity: (line, quantity) =>
    set((state) =>
      change(state, (lines) => setLineQuantity(lines, line, quantity)),
    ),
  removeFromCart: (removed) =>
    set((state) => change(state, (lines) => removeLines(lines, removed))),
  restoreToCart: (line, index) =>
    set((state) => change(state, (lines) => restoreLine(lines, line, index))),
  receiveUserCart: (lines, merged) =>
    set(({ guestCart }) => ({
      // What the visitor added while the cart was loading.
      userCart: subtractLines(guestCart, merged).reduce(addLine, lines),
      guestCart: [],
      hasUserCartFailed: false,
    })),
  setUserCartFailed: (hasUserCartFailed) => set({ hasUserCartFailed }),
});
