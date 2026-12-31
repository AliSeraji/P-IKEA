/** Accepts only same-origin absolute paths (`/x`), never `//host` or `/\host`. */
export function safeRedirectPath(
  value: unknown,
  fallback = "/account",
): string {
  if (typeof value !== "string" || !value.startsWith("/")) return fallback;
  if (value.startsWith("//") || value.startsWith("/\\")) return fallback;
  if (/[\u0000-\u001f]/.test(value)) return fallback;
  try {
    const url = new URL(value, "http://internal.invalid");
    if (url.origin !== "http://internal.invalid") return fallback;
    if (url.pathname.startsWith("/auth")) return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}

/** The login page, which leads back to `returnTo`. */
export function authRedirectPath(returnTo: string) {
  return `/auth?redirect=${encodeURIComponent(returnTo)}`;
}
