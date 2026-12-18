import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { OTP_LENGTH, OTP_MAX_ATTEMPTS } from "./constants";

// The IPPanel pattern types the code as an integer, which would drop a leading zero.
export function generateOtp(): string {
  return String(randomInt(10 ** (OTP_LENGTH - 1), 10 ** OTP_LENGTH));
}

// Keyed so a leaked database alone can't brute-force the 10^6 code space.
export function hashOtp(phone: string, code: string, secret: string): string {
  return createHmac("sha256", secret)
    .update(`otp:${phone}:${code}`)
    .digest("hex");
}

export function otpMatches(
  expectedHash: string,
  phone: string,
  code: string,
  secret: string,
): boolean {
  const actual = Buffer.from(hashOtp(phone, code, secret), "hex");
  const expected = Buffer.from(expectedHash, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export type OtpChallengeState = {
  attempts: number;
  expiresAt: number;
  consumedAt: number | null;
};

export type OtpCheck = "ok" | "expired" | "exhausted";

/** Whether a challenge may still accept a verification attempt. */
export function checkOtpChallenge(
  challenge: OtpChallengeState,
  now: number,
): OtpCheck {
  if (challenge.consumedAt !== null || challenge.expiresAt <= now)
    return "expired";
  if (challenge.attempts >= OTP_MAX_ATTEMPTS) return "exhausted";
  return "ok";
}
