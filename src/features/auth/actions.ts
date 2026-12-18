"use server";

import { getClientIp } from "@/lib/auth/request-ip";
import {
  createPinSchema,
  pinLoginSchema,
  sendOtpSchema,
  verifyOtpSchema,
} from "@/lib/auth/schemas";
import * as auth from "@/lib/auth/service";
import { destroySession } from "@/lib/auth/session";

function invalid(error: { issues: { message: string }[] }): auth.AuthFailure {
  return {
    ok: false,
    error: error.issues[0]?.message ?? "اطلاعات وارد شده معتبر نیست.",
  };
}

export async function sendOtpAction(input: { phone: string }) {
  const parsed = sendOtpSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  return auth.sendOtp(parsed.data.phone, await getClientIp());
}

export async function verifyOtpAction(input: {
  phone: string;
  code: string;
  intent: string;
}) {
  const parsed = verifyOtpSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { phone, code, intent } = parsed.data;
  return auth.verifyOtp(phone, code, intent, await getClientIp());
}

export async function completePinSetupAction(input: {
  pin: string;
  confirmPin: string;
  firstName?: string;
  lastName?: string;
}) {
  const parsed = createPinSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { pin, firstName, lastName } = parsed.data;
  return auth.completePinSetup({ pin, firstName, lastName });
}

export async function loginWithPinAction(input: {
  phone: string;
  pin: string;
}) {
  const parsed = pinLoginSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  return auth.loginWithPin(
    parsed.data.phone,
    parsed.data.pin,
    await getClientIp(),
  );
}

export async function logoutAction() {
  await destroySession();
  return { ok: true } as const;
}
