import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { createAuthSlice } from "./slices/auth-slice";
import { createCartSlice } from "./slices/cart-slice";
import { createUiSlice } from "./slices/ui-slice";
import { createWishlistSlice } from "./slices/wishlist-slice";
import type { AppState } from "./types";

export const APP_STORE_KEY = "app-store";

export const useAppStore = create<AppState>()(
  persist(
    (...a) => ({
      ...createAuthSlice(...a),
      ...createCartSlice(...a),
      ...createWishlistSlice(...a),
      ...createUiSlice(...a),
    }),
    {
      name: APP_STORE_KEY,
      version: 1,
      storage: createJSONStorage(() => window.localStorage),
      partialize: (state) => ({
        guestCart: state.guestCart,
        guestWishlist: state.guestWishlist,
      }),
      // Rehydrated by <StoreHydrator /> after mount so SSR HTML and the first client render match.
      skipHydration: true,
    },
  ),
);

export type { AppState };
