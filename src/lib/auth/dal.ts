import "server-only";
import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { readSessionUser } from "./session";

export const getCurrentUser = cache(readSessionUser);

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
