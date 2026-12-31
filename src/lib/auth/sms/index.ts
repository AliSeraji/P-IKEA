import "server-only";
import { env } from "@/lib/env";
import { IPPANEL_OTP_PARAM, SMS_TIMEOUT_MS } from "../constants";
import { consoleSmsProvider } from "./console-provider";
import { createIppanelSmsProvider } from "./ippanel-provider";
import type { SmsProvider } from "./types";

/** For the online demo: sends nothing and logs nothing, because the page shows the code itself. */
const demoSmsProvider: SmsProvider = {
  name: "demo",
  sendOtp: async () => ({ ok: true }),
};

function createSmsProvider(): SmsProvider {
  if (env.DEMO_MODE) {
    return env.NODE_ENV === "development"
      ? consoleSmsProvider
      : demoSmsProvider;
  }
  if (
    env.SMS_PROVIDER === "ippanel" &&
    env.IPPANEL_API_KEY &&
    env.IPPANEL_SENDER_NUMBER
  ) {
    return createIppanelSmsProvider({
      apiKey: env.IPPANEL_API_KEY,
      senderNumber: env.IPPANEL_SENDER_NUMBER,
      patternCode: env.IPPANEL_PATTERN_CODE,
      codeParam: IPPANEL_OTP_PARAM,
      timeoutMs: SMS_TIMEOUT_MS,
    });
  }
  return consoleSmsProvider;
}

export const smsProvider = createSmsProvider();
