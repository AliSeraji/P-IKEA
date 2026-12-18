export type SmsSendResult = { ok: true } | { ok: false; reason: string };

export interface SmsProvider {
  readonly name: string;
  sendOtp(phone: string, code: string): Promise<SmsSendResult>;
}
