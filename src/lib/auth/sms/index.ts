import "server-only";
import { env } from "@/lib/env";
import { IPPANEL_OTP_PARAM, SMS_TIMEOUT_MS } from "../constants";
import { consoleSmsProvider } from "./console-provider";
import { createIppanelSmsProvider } from "./ippanel-provider";
import type { SmsProvider } from "./types";

function createSmsProvider(): SmsProvider {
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
