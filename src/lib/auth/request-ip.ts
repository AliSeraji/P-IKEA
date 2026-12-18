import "server-only";
import { headers } from "next/headers";

// Assumes deployment behind a reverse proxy that sets X-Forwarded-For (see decisions.md).
export async function getClientIp(): Promise<string> {
  const requestHeaders = await headers();
  const forwarded = requestHeaders
    .get("x-forwarded-for")
    ?.split(",")[0]
    ?.trim();
  return forwarded || requestHeaders.get("x-real-ip")?.trim() || "unknown";
}
