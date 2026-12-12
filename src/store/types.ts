import type { AuthSlice } from "./slices/auth-slice";
import type { CartSlice } from "./slices/cart-slice";
import type { UiSlice } from "./slices/ui-slice";
import type { WishlistSlice } from "./slices/wishlist-slice";

export type AppState = AuthSlice & CartSlice & WishlistSlice & UiSlice;

export type AppStateMiddlewares = [["zustand/persist", unknown]];
