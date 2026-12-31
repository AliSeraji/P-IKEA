"use client";

import { useEffect } from "react";
import { useAppStore } from "@/store";
import { loadUserCart, startCartSync } from "../cart-sync";

/** Loads the account's cart after login, and saves its changes. */
export function CartSync() {
  // Also when a guest cart turns up later, from another tab.
  const mustLoad = useAppStore(
    ({ hasHydrated, user, userCart, guestCart }) =>
      hasHydrated &&
      user !== null &&
      (userCart === null || guestCart.length > 0),
  );

  useEffect(startCartSync, []);
  useEffect(() => {
    if (mustLoad) void loadUserCart();
  }, [mustLoad]);

  return null;
}
