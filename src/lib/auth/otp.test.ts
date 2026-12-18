import { describe, expect, it } from "vitest";
import { OTP_MAX_ATTEMPTS } from "./constants";
import { checkOtpChallenge, generateOtp, hashOtp, otpMatches } from "./otp";

const SECRET = "test-secret-that-is-long-enough-123456";
const PHONE = "+989121234567";

describe("generateOtp", () => {
  it("always returns 6 digits and never starts with 0", () => {
    for (let i = 0; i < 2000; i++)
      expect(generateOtp()).toMatch(/^[1-9]\d{5}$/);
  });

  it("is not constant", () => {
    expect(
      new Set(Array.from({ length: 50 }, generateOtp)).size,
    ).toBeGreaterThan(40);
  });
});

describe("OTP hashing", () => {
  it("never stores the plain code", () => {
    expect(hashOtp(PHONE, "123456", SECRET)).not.toContain("123456");
  });

  it("matches only the same code, phone and secret", () => {
    const stored = hashOtp(PHONE, "042137", SECRET);
    expect(otpMatches(stored, PHONE, "042137", SECRET)).toBe(true);
    expect(otpMatches(stored, PHONE, "042138", SECRET)).toBe(false);
    expect(otpMatches(stored, "+989121234568", "042137", SECRET)).toBe(false);
    expect(otpMatches(stored, PHONE, "042137", `${SECRET}x`)).toBe(false);
  });

  it("rejects malformed stored hashes", () => {
    expect(otpMatches("abc", PHONE, "042137", SECRET)).toBe(false);
  });
});

describe("checkOtpChallenge", () => {
  const now = 1_000_000;
  const base = { attempts: 0, expiresAt: now + 60_000, consumedAt: null };

  it("accepts a fresh challenge", () => {
    expect(checkOtpChallenge(base, now)).toBe("ok");
  });

  it("rejects expired, consumed and exhausted challenges", () => {
    expect(checkOtpChallenge({ ...base, expiresAt: now }, now)).toBe("expired");
    expect(checkOtpChallenge({ ...base, consumedAt: now - 1 }, now)).toBe(
      "expired",
    );
    expect(
      checkOtpChallenge({ ...base, attempts: OTP_MAX_ATTEMPTS }, now),
    ).toBe("exhausted");
    expect(
      checkOtpChallenge({ ...base, attempts: OTP_MAX_ATTEMPTS - 1 }, now),
    ).toBe("ok");
  });
});
