"use client";

import { useEffect } from "react";
import { useAppStore } from "@/store";
import type { SessionUser } from "@/types/user";

/** Mirrors the server session into the client store (header, cart scope). */
export function SessionUserSync({ user }: { user: SessionUser | null }) {
  useEffect(() => {
    const { user: current, setUser, signOut } = useAppStore.getState();
    if (user) setUser(user);
    else if (current) signOut();
  }, [user]);

  return null;
}
