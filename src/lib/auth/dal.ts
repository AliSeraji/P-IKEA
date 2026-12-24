import "server-only";
import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { env } from "@/lib/env";
import type { SessionUser } from "@/types/user";

/** Always a guest while `AUTH_ENABLED` is off; the session code (and its database) is then never loaded. */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  if (!env.AUTH_ENABLED) return null;
  const { readSessionUser } = await import("./session");
  return readSessionUser();
});

export function authRedirectPath(returnTo: string) {
  return `/auth?redirect=${encodeURIComponent(returnTo)}`;
}

export async function requireUser(returnTo: string) {
  const user = await getCurrentUser();
  if (!user) redirect(authRedirectPath(returnTo));
  return user;
}

export async function requireAdmin(returnTo: string) {
  const user = await requireUser(returnTo);
  if (user.role !== "admin") notFound();
  return user;
}
