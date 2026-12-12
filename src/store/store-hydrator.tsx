"use client";

import { useEffect } from "react";
import { APP_STORE_KEY, useAppStore } from "./index";

export function StoreHydrator() {
  useEffect(() => {
    const rehydrate = () =>
      Promise.resolve(useAppStore.persist.rehydrate()).finally(() =>
        useAppStore.getState().setHasHydrated(true),
      );
    void rehydrate();

    const onStorage = (event: StorageEvent) => {
      if (event.key === APP_STORE_KEY) void rehydrate();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return null;
}
