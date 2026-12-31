import "server-only";
import { randomUUID } from "node:crypto";
import { env } from "@/lib/env";
import {
  otpChallengeRepository,
  rateLimitStore,
  userRepository,
} from "@/lib/repositories/auth";
import type { UserRecord } from "@/lib/repositories/auth-types";
import type { SessionUser } from "@/types/user";
import { isBootstrapAdmin } from "./admins";
import {
  OTP_MAX_ATTEMPTS,
  OTP_RESEND_COOLDOWN_MS,
  OTP_TTL_MS,
  RATE_LIMIT_RETENTION_MS,
  RATE_LIMITS,
} from "./constants";
import { checkOtpChallenge, generateOtp, hashOtp, otpMatches } from "./otp";
import { hashPin, verifyPin } from "./pin-hash";
import { RateLimiter } from "./rate-limit";
import type { OtpIntent } from "./schemas";
import { getSessionSecret } from "./secret";
import {
  clearAuthFlow,
  createSession,
  readAuthFlow,
  startAuthFlow,
  toSessionUser,
  type AuthFlowPurpose,
} from "./session";
import { smsProvider } from "./sms";

export type AuthFailure = {
  ok: false;
  error: string;
  retryAfterSeconds?: number;
  canUsePin?: boolean;
  restart?: boolean;
};

const MESSAGES = {
  rateLimited: "تعداد درخواست‌ها زیاد است. کمی بعد دوباره تلاش کنید.",
  sendFailed: "ارسال کد ممکن نشد. دوباره تلاش کنید یا با رمز ۶ رقمی وارد شوید.",
  wrongCode: "کد وارد شده نادرست یا منقضی شده است.",
  exhausted: "تعداد تلاش‌ها بیش از حد مجاز شد. کد جدید دریافت کنید.",
  wrongPin: "شماره موبایل یا رمز نادرست است.",
  pinLocked: "ورود با رمز موقتاً غیرفعال شد. با کد پیامکی وارد شوید.",
  flowExpired: "مهلت این مرحله تمام شده است. دوباره شماره خود را وارد کنید.",
} as const;

const limiter = new RateLimiter(rateLimitStore);
const seconds = (ms: number) => Math.ceil(ms / 1000);

function rateLimited(
  retryAfterMs: number,
  error: string = MESSAGES.rateLimited,
): AuthFailure {
  return { ok: false, error, retryAfterSeconds: seconds(retryAfterMs) };
}

async function signIn(user: UserRecord): Promise<SessionUser> {
  const promoted =
    user.role !== "admin" && isBootstrapAdmin(user.phone)
      ? ((await userRepository.update(user.id, { role: "admin" })) ?? user)
      : user;
  await createSession(promoted);
  return toSessionUser(promoted);
}

export type SendOtpSuccess = {
  ok: true;
  phone: string;
  resendAfterSeconds: number;
  expiresInSeconds: number;
  canUsePin: boolean;
  /** Only in demo mode: the code itself, to show on screen. */
  demoCode?: string;
};

export async function sendOtp(
  phone: string,
  ip: string,
): Promise<SendOtpSuccess | AuthFailure> {
  const ipCheck = { rule: RATE_LIMITS.otpSendIpHourly, subject: ip };
  // These protect the SMS budget. A demo sends none, and testers log in again and again.
  const phoneChecks = env.DEMO_MODE
    ? []
    : [
        { rule: RATE_LIMITS.otpSendPhoneCooldown, subject: phone },
        { rule: RATE_LIMITS.otpSendPhoneHourly, subject: phone },
      ];

  const { decision, ids } = await limiter.limit([ipCheck, ...phoneChecks]);
  if (!decision.allowed) return rateLimited(decision.retryAfterMs);

  const now = Date.now();
  await Promise.all([
    rateLimitStore.prune(now - RATE_LIMIT_RETENTION_MS),
    otpChallengeRepository.pruneExpired(now),
  ]);

  const code = generateOtp();
  const challengeId = randomUUID();
  await otpChallengeRepository.replace({
    id: challengeId,
    phone,
    codeHash: hashOtp(phone, code, getSessionSecret()),
    expiresAt: now + OTP_TTL_MS,
    createdAt: now,
  });

  const user = await userRepository.findByPhone(phone);
  const canUsePin = Boolean(user?.pinHash);
  const result = await smsProvider.sendOtp(phone, code);

  if (!result.ok) {
    console.error(
      `[auth] SMS send failed via ${smsProvider.name}: ${result.reason}`,
    );
    await otpChallengeRepository.remove(challengeId);
    // The per-IP hit stays, so a failing provider can't be used as an unlimited lookup.
    await limiter.release(ids.slice(1));
    return { ok: false, error: MESSAGES.sendFailed, canUsePin };
  }

  return {
    ok: true,
    phone,
    resendAfterSeconds: seconds(OTP_RESEND_COOLDOWN_MS),
    expiresInSeconds: seconds(OTP_TTL_MS),
    canUsePin,
    ...(env.DEMO_MODE && { demoCode: code }),
  };
}

export type VerifyOtpSuccess =
  | { ok: true; next: "done"; user: SessionUser }
  | { ok: true; next: "create_pin"; purpose: AuthFlowPurpose };

export async function verifyOtp(
  phone: string,
  code: string,
  intent: OtpIntent,
  ip: string,
): Promise<VerifyOtpSuccess | AuthFailure> {
  const { decision } = await limiter.limit([
    { rule: RATE_LIMITS.otpVerifyIp, subject: ip },
    { rule: RATE_LIMITS.otpVerifyPhone, subject: phone },
  ]);
  if (!decision.allowed) return rateLimited(decision.retryAfterMs);

  const now = Date.now();
  const challenge = await otpChallengeRepository.findLatest(phone);
  if (!challenge) return { ok: false, error: MESSAGES.wrongCode };

  const state = checkOtpChallenge(challenge, now);
  if (state === "expired") return { ok: false, error: MESSAGES.wrongCode };
  if (state === "exhausted") {
    await otpChallengeRepository.remove(challenge.id);
    return { ok: false, error: MESSAGES.exhausted };
  }

  const attempts = await otpChallengeRepository.recordAttempt(
    challenge.id,
    OTP_MAX_ATTEMPTS,
  );
  if (attempts === null) {
    await otpChallengeRepository.remove(challenge.id);
    return { ok: false, error: MESSAGES.exhausted };
  }

  if (!otpMatches(challenge.codeHash, phone, code, getSessionSecret())) {
    if (attempts >= OTP_MAX_ATTEMPTS) {
      await otpChallengeRepository.remove(challenge.id);
      return { ok: false, error: MESSAGES.exhausted };
    }
    return { ok: false, error: MESSAGES.wrongCode };
  }

  if (!(await otpChallengeRepository.consume(challenge.id, now))) {
    return { ok: false, error: MESSAGES.wrongCode };
  }

  // A verified OTP lifts the PIN lockout.
  await limiter.reset({ rule: RATE_LIMITS.pinFailuresPhone, subject: phone });

  const user = await userRepository.findByPhone(phone);
  const purpose: AuthFlowPurpose | null = !user
    ? "signup"
    : !user.pinHash
      ? "set_pin"
      : intent === "reset_pin"
        ? "reset_pin"
        : null;

  if (purpose) {
    await startAuthFlow(phone, purpose);
    return { ok: true, next: "create_pin", purpose };
  }

  await clearAuthFlow();
  return { ok: true, next: "done", user: await signIn(user!) };
}

export type CompletePinInput = {
  pin: string;
  firstName: string | null;
  lastName: string | null;
};

export async function completePinSetup(
  input: CompletePinInput,
): Promise<{ ok: true; user: SessionUser } | AuthFailure> {
  const flow = await readAuthFlow();
  if (!flow) return { ok: false, error: MESSAGES.flowExpired, restart: true };

  const pinHash = await hashPin(input.pin);
  const existing = await userRepository.findByPhone(flow.phone);

  let user: UserRecord | null;
  if (existing) {
    user = await userRepository.update(existing.id, {
      pinHash,
      ...(flow.purpose !== "reset_pin" && {
        firstName: input.firstName ?? existing.firstName,
        lastName: input.lastName ?? existing.lastName,
      }),
    });
  } else {
    user = await userRepository.create({
      phone: flow.phone,
      firstName: input.firstName,
      lastName: input.lastName,
      role: isBootstrapAdmin(flow.phone) ? "admin" : "customer",
      pinHash,
    });
  }
  if (!user) return { ok: false, error: MESSAGES.flowExpired, restart: true };

  await clearAuthFlow();
  await limiter.reset({
    rule: RATE_LIMITS.pinFailuresPhone,
    subject: flow.phone,
  });
  return { ok: true, user: await signIn(user) };
}

export async function loginWithPin(
  phone: string,
  pin: string,
  ip: string,
): Promise<{ ok: true; user: SessionUser } | AuthFailure> {
  const failuresCheck = { rule: RATE_LIMITS.pinFailuresPhone, subject: phone };

  const ipLimit = await limiter.limit([
    { rule: RATE_LIMITS.pinLoginIp, subject: ip },
  ]);
  if (!ipLimit.decision.allowed)
    return rateLimited(ipLimit.decision.retryAfterMs);

  // Failures are tracked per phone whether or not an account exists, so the lockout reveals nothing.
  const lock = await limiter.check([failuresCheck]);
  if (!lock.allowed) return rateLimited(lock.retryAfterMs, MESSAGES.pinLocked);

  const user = await userRepository.findByPhone(phone);
  const valid = await verifyPin(user?.pinHash ?? null, pin);

  if (!valid || !user) {
    await limiter.consume([failuresCheck]);
    const after = await limiter.check([failuresCheck]);
    return after.allowed
      ? { ok: false, error: MESSAGES.wrongPin }
      : rateLimited(after.retryAfterMs, MESSAGES.pinLocked);
  }

  await limiter.reset(failuresCheck);
  return { ok: true, user: await signIn(user) };
}
