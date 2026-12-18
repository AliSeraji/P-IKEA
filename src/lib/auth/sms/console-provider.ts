import type { SmsProvider } from "./types";

/** Development only: prints the code to the server console instead of sending an SMS. */
export const consoleSmsProvider: SmsProvider = {
  name: "console",
  async sendOtp(phone, code) {
    console.info(`[sms:console] OTP for ${phone}: ${code}`);
    return { ok: true };
  },
};
