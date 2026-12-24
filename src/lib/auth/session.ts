import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { env } from "@/lib/env";
import { sessionRepository, userRepository } from "@/lib/repositories/auth";
import type { UserRecord } from "@/lib/repositories/auth-types";
import type { SessionUser } from "@/types/user";
import {
  AUTH_FLOW_COOKIE,
  AUTH_FLOW_TTL_MS,
  SESSION_COOKIE,
  SESSION_TTL_MS,
} from "./constants";
import { getSessionSecret } from "./secret";
import {
  createSignedToken,
  verifySignedToken,
  type SessionTokenPayload,
} from "./signed-token";
import type { AuthFlowPurpose } from "./session-types";

const cookieBase = {
  httpOnly: true,
  // Browsers treat http://localhost as secure, but Safari drops Secure cookies there.
  secure: env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
} as const;

const hashSessionId = (sid: string) =>
  createHash("sha256").update(sid).digest("hex");

export function toSessionUser(user: UserRecord): SessionUser {
  return {
    id: user.id,
    phone: user.phone,
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role,
  };
}

export async function createSession(user: UserRecord): Promise<void> {
  const now = Date.now();
  const sid = randomBytes(32).toString("base64url");
  const expiresAt = now + SESSION_TTL_MS;
  await sessionRepository.create({
    idHash: hashSessionId(sid),
    userId: user.id,
    expiresAt,
    createdAt: now,
  });

  const token = createSignedToken<SessionTokenPayload>(
    { typ: "session", sid, uid: user.id, role: user.role, exp: expiresAt },
    getSessionSecret(),
  );
  (await cookies()).set(SESSION_COOKIE, token, {
    ...cookieBase,
    expires: new Date(expiresAt),
  });
}

async function readSessionToken() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  // Expiry checks read the clock, which must stay out of the prerendered shell.
  await io();
  return verifySignedToken<SessionTokenPayload>(
    token,
    "session",
    env.SESSION_SECRET,
  );
}

/** Validates the cookie signature *and* the stored session, so logged-out or revoked sessions fail. */
export async function readSessionUser(): Promise<SessionUser | null> {
  const payload = await readSessionToken();
  if (!payload) return null;
  const session = await sessionRepository.find(hashSessionId(payload.sid));
  if (
    !session ||
    session.userId !== payload.uid ||
    session.expiresAt <= Date.now()
  )
    return null;
  const user = await userRepository.findById(session.userId);
  return user ? toSessionUser(user) : null;
}

export async function destroySession(): Promise<void> {
  const payload = await readSessionToken();
  if (payload) await sessionRepository.remove(hashSessionId(payload.sid));
  (await cookies()).delete(SESSION_COOKIE);
}

export type { AuthFlowPurpose } from "./session-types";

type AuthFlowPayload = {
  typ: "auth_flow";
  phone: string;
  purpose: AuthFlowPurpose;
  exp: number;
};

/** Proof that the phone was just verified by OTP, needed to create or reset a PIN. */
export async function startAuthFlow(phone: string, purpose: AuthFlowPurpose) {
  const exp = Date.now() + AUTH_FLOW_TTL_MS;
  const token = createSignedToken<AuthFlowPayload>(
    { typ: "auth_flow", phone, purpose, exp },
    getSessionSecret(),
  );
  (await cookies()).set(AUTH_FLOW_COOKIE, token, {
    ...cookieBase,
    expires: new Date(exp),
  });
}

export async function readAuthFlow() {
  const token = (await cookies()).get(AUTH_FLOW_COOKIE)?.value;
  await io();
  return verifySignedToken<AuthFlowPayload>(
    token,
    "auth_flow",
    env.SESSION_SECRET,
  );
}

export async function clearAuthFlow() {
  (await cookies()).delete(AUTH_FLOW_COOKIE);
}
