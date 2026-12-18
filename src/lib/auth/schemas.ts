import { z } from "zod";
import { toEnglishDigits } from "@/lib/format";
import { OTP_LENGTH, PIN_LENGTH } from "./constants";
import { normalizeIranMobile } from "./phone";
import { getPinProblem, PIN_PROBLEM_MESSAGES } from "./pin-rules";

const digits = (length: number, message: string) =>
  z
    .string()
    .transform((value) => toEnglishDigits(value).trim())
    .pipe(z.string().regex(new RegExp(`^\\d{${length}}$`), message));

export const phoneSchema = z
  .string()
  .trim()
  .min(1, "شماره موبایل را وارد کنید.")
  .transform((value, ctx) => {
    const phone = normalizeIranMobile(value);
    if (!phone) {
      ctx.addIssue({ code: "custom", message: "شماره موبایل معتبر نیست." });
      return z.NEVER;
    }
    return phone;
  });

export const otpCodeSchema = digits(OTP_LENGTH, "کد ۶ رقمی را کامل وارد کنید.");
export const pinSchema = digits(PIN_LENGTH, "رمز ۶ رقمی را کامل وارد کنید.");

export const newPinSchema = pinSchema.superRefine((pin, ctx) => {
  const problem = getPinProblem(pin);
  if (problem)
    ctx.addIssue({ code: "custom", message: PIN_PROBLEM_MESSAGES[problem] });
});

const optionalName = z
  .string()
  .trim()
  .max(50, "حداکثر ۵۰ نویسه.")
  .optional()
  .transform((value) => value || null);

export const otpIntentSchema = z.enum(["login", "reset_pin"]);
export type OtpIntent = z.infer<typeof otpIntentSchema>;

export const sendOtpSchema = z.object({ phone: phoneSchema });

export const verifyOtpSchema = z.object({
  phone: phoneSchema,
  code: otpCodeSchema,
  intent: otpIntentSchema,
});

export const pinLoginSchema = z.object({ phone: phoneSchema, pin: pinSchema });

export const createPinSchema = z
  .object({
    pin: newPinSchema,
    confirmPin: pinSchema,
    firstName: optionalName,
    lastName: optionalName,
  })
  .refine((value) => value.pin === value.confirmPin, {
    path: ["confirmPin"],
    message: "تکرار رمز با رمز یکسان نیست.",
  });

export type CreatePinInput = z.input<typeof createPinSchema>;
