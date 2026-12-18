import "server-only";
import { env } from "@/lib/env";

export function getSessionSecret(): string {
  if (!env.SESSION_SECRET) {
    throw new Error(
      "SESSION_SECRET is not set. Add a random value of at least 32 characters to .env.local.",
    );
  }
  return env.SESSION_SECRET;
}
