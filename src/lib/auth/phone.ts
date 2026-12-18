import { toEnglishDigits } from "@/lib/format";

const IRAN_MOBILE = /^9\d{9}$/;

/** Normalizes an Iranian mobile number to E.164 (`+989xxxxxxxxx`), or returns null. */
export function normalizeIranMobile(input: string): string | null {
  const digits = toEnglishDigits(input).replace(/[\s\-()]/g, "");
  let national: string;
  if (digits.startsWith("+98")) national = digits.slice(3);
  else if (digits.startsWith("0098")) national = digits.slice(4);
  else if (digits.startsWith("98") && digits.length === 12)
    national = digits.slice(2);
  else if (digits.startsWith("0")) national = digits.slice(1);
  else national = digits;
  return IRAN_MOBILE.test(national) ? `+98${national}` : null;
}

/** `+989121234567` → `09121234567` */
export function toNationalPhone(e164: string): string {
  return e164.replace(/^\+98/, "0");
}
