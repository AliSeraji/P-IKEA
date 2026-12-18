import { createHmac, timingSafeEqual } from "node:crypto";

// Kept free of `server-only` and of env.ts so proxy.ts can verify session cookies too.

export type TokenPayload = { typ: string; exp: number };

function sign(data: string, secret: string) {
  return createHmac("sha256", secret).update(data).digest("base64url");
}

export function createSignedToken<T extends TokenPayload>(
  payload: T,
  secret: string,
): string {
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${data}.${sign(data, secret)}`;
}

export function verifySignedToken<T extends TokenPayload>(
  token: string | undefined,
  typ: T["typ"],
  secret: string | undefined,
  now: number = Date.now(),
): T | null {
  if (!token || !secret) return null;
  const [data, signature, ...rest] = token.split(".");
  if (!data || !signature || rest.length > 0) return null;

  const expected = Buffer.from(sign(data, secret));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual))
    return null;

  try {
    const payload = JSON.parse(
      Buffer.from(data, "base64url").toString("utf8"),
    ) as Partial<T>;
    if (
      payload.typ !== typ ||
      typeof payload.exp !== "number" ||
      payload.exp <= now
    )
      return null;
    return payload as T;
  } catch {
    return null;
  }
}

export type SessionTokenPayload = {
  typ: "session";
  sid: string;
  uid: string;
  role: "customer" | "admin";
  exp: number;
};
