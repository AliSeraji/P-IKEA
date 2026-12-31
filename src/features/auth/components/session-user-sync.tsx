"use client";

import { useEffect } from "react";
import { useAppStore } from "@/store";
import type { SessionUser } from "@/types/user";

/** Tells the client store who is logged in (header, cart). `null` is a guest. */
export function SessionUserSync({ user }: { user: SessionUser | null }) {
  useEffect(() => {
    const { user: current, setUser, signOut } = useAppStore.getState();
    if (current && !user) signOut();
    else setUser(user);
  }, [user]);

  return null;
}
