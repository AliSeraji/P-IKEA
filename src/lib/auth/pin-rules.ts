import { PIN_LENGTH } from "./constants";

const ASCENDING = "01234567890";
const DESCENDING = "09876543210";

export type PinProblem = "format" | "repeated" | "sequential" | "common";

const COMMON_PINS = new Set([
  "123123",
  "121212",
  "112233",
  "123321",
  "111222",
  "007007",
]);

export function getPinProblem(pin: string): PinProblem | null {
  if (!new RegExp(`^\\d{${PIN_LENGTH}}$`).test(pin)) return "format";
  if (/^(\d)\1+$/.test(pin)) return "repeated";
  if (ASCENDING.includes(pin) || DESCENDING.includes(pin)) return "sequential";
  if (COMMON_PINS.has(pin)) return "common";
  return null;
}

export const PIN_PROBLEM_MESSAGES: Record<PinProblem, string> = {
  format: "رمز باید ۶ رقم باشد.",
  repeated: "رمز نباید از یک رقم تکراری تشکیل شود.",
  sequential: "رمز نباید ارقام پشت سر هم باشد (مثل ۱۲۳۴۵۶).",
  common: "این رمز بسیار رایج است؛ رمز دیگری انتخاب کنید.",
};
