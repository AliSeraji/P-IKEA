const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export const OTP_LENGTH = 6;
export const PIN_LENGTH = 6;
export const OTP_TTL_MS = 2 * MINUTE;
export const OTP_MAX_ATTEMPTS = 5;
export const OTP_RESEND_COOLDOWN_MS = MINUTE;
export const AUTH_FLOW_TTL_MS = 10 * MINUTE;
export const SESSION_TTL_MS = 30 * DAY;
export const SMS_TIMEOUT_MS = 10 * SECOND;
/** Placeholder of IPPanel pattern `efa0jtbqficph9i` (`%user_code%`) that receives the OTP. */
export const IPPANEL_OTP_PARAM = "user_code";

export const SESSION_COOKIE = "session";
export const AUTH_FLOW_COOKIE = "auth_flow";

export type RateLimitRule = {
  name: string;
  limit: number;
  windowMs: number;
};

// Per-IP limits are generous because Iranian mobile carriers put many users behind one NAT address.
export const RATE_LIMITS = {
  otpSendPhoneCooldown: {
    name: "otp-send:phone:cooldown",
    limit: 1,
    windowMs: OTP_RESEND_COOLDOWN_MS,
  },
  otpSendPhoneHourly: {
    name: "otp-send:phone:hourly",
    limit: 3,
    windowMs: HOUR,
  },
  otpSendIpHourly: { name: "otp-send:ip:hourly", limit: 30, windowMs: HOUR },
  otpVerifyPhone: {
    name: "otp-verify:phone",
    limit: 10,
    windowMs: 15 * MINUTE,
  },
  otpVerifyIp: { name: "otp-verify:ip", limit: 60, windowMs: 15 * MINUTE },
  pinFailuresPhone: { name: "pin-fail:phone", limit: 5, windowMs: 30 * MINUTE },
  pinLoginIp: { name: "pin-login:ip", limit: 30, windowMs: 15 * MINUTE },
  orderUser: { name: "order:user", limit: 10, windowMs: 15 * MINUTE },
} as const satisfies Record<string, RateLimitRule>;

export const RATE_LIMIT_RETENTION_MS = DAY;
