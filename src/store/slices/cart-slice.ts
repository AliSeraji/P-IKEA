import type { StateCreator } from "zustand";
import { addLine, setLineQuantity } from "@/lib/cart/lines";
import type { CartLine } from "@/types/cart";
import type { AppState, AppStateMiddlewares } from "../types";

export type CartSlice = {
  guestCart: CartLine[];
  userCart: CartLine[];
  addToCart: (line: CartLine) => void;
  setCartQuantity: (line: Omit<CartLine, "quantity">, quantity: number) => void;
  setUserCart: (lines: CartLine[]) => void;
  clearGuestCart: () => void;
  clearUserCart: () => void;
};

export const createCartSlice: StateCreator<
  AppState,
  AppStateMiddlewares,
  [],
  CartSlice
> = (set) => ({
  guestCart: [],
  userCart: [],
  addToCart: (line) =>
    set((state) =>
      state.user
        ? { userCart: addLine(state.userCart, line) }
        : { guestCart: addLine(state.guestCart, line) },
    ),
  setCartQuantity: (line, quantity) =>
    set((state) =>
      state.user
        ? { userCart: setLineQuantity(state.userCart, line, quantity) }
        : { guestCart: setLineQuantity(state.guestCart, line, quantity) },
    ),
  setUserCart: (userCart) => set({ userCart }),
  clearGuestCart: () => set({ guestCart: [] }),
  clearUserCart: () => set({ userCart: [] }),
});
