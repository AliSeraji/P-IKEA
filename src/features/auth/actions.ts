"use server";

import { getClientIp } from "@/lib/auth/request-ip";
import {
  createPinSchema,
  pinLoginSchema,
  sendOtpSchema,
  verifyOtpSchema,
} from "@/lib/auth/schemas";
import type { AuthFailure } from "@/lib/auth/service";
import { env } from "@/lib/env";

const AUTH_DISABLED: AuthFailure = {
  ok: false,
  error: "ورود و ثبت‌نام موقتاً غیرفعال است.",
};

// Loaded on demand: the service opens the database, which must not happen while auth is off.
const loadAuthService = () => import("@/lib/auth/service");

function invalid(error: { issues: { message: string }[] }): AuthFailure {
  return {
    ok: false,
    error: error.issues[0]?.message ?? "اطلاعات وارد شده معتبر نیست.",
  };
}

export async function sendOtpAction(input: { phone: string }) {
  if (!env.AUTH_ENABLED) return AUTH_DISABLED;
  const parsed = sendOtpSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const auth = await loadAuthService();
  return auth.sendOtp(parsed.data.phone, await getClientIp());
}

export async function verifyOtpAction(input: {
  phone: string;
  code: string;
  intent: string;
}) {
  if (!env.AUTH_ENABLED) return AUTH_DISABLED;
  const parsed = verifyOtpSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { phone, code, intent } = parsed.data;
  const auth = await loadAuthService();
  return auth.verifyOtp(phone, code, intent, await getClientIp());
}

export async function completePinSetupAction(input: {
  pin: string;
  confirmPin: string;
  firstName?: string;
  lastName?: string;
}) {
  if (!env.AUTH_ENABLED) return AUTH_DISABLED;
  const parsed = createPinSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { pin, firstName, lastName } = parsed.data;
  const auth = await loadAuthService();
  return auth.completePinSetup({ pin, firstName, lastName });
}

export async function loginWithPinAction(input: {
  phone: string;
  pin: string;
}) {
  if (!env.AUTH_ENABLED) return AUTH_DISABLED;
  const parsed = pinLoginSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const auth = await loadAuthService();
  return auth.loginWithPin(
    parsed.data.phone,
    parsed.data.pin,
    await getClientIp(),
  );
}

export async function logoutAction() {
  if (env.AUTH_ENABLED) {
    const { destroySession } = await import("@/lib/auth/session");
    await destroySession();
  }
  return { ok: true } as const;
}
