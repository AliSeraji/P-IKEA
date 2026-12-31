import { z } from "zod";
import { phoneSchema } from "@/lib/auth/schemas";
import { toEnglishDigits } from "@/lib/format";
import {
  SHIPPING_AREAS,
  SHIPPING_PRICE_TYPES,
  type AddressDetails,
  type ShippingMethodDetails,
} from "@/types/order";
import { PROVINCES } from "./provinces";

const text = (max: number, required: string) =>
  z.string().trim().min(1, required).max(max, `حداکثر ${max} نویسه.`);

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `حداکثر ${max} نویسه.`)
    .transform((value) => value || null);

/** Digits in any script, stored as English ones. */
const withDigits = <T extends z.ZodType<unknown, string>>(schema: T) =>
  z.string().transform(toEnglishDigits).pipe(schema);

const provinceSchema = z
  .string()
  .refine(
    (value) => PROVINCES.some((province) => province === value),
    "استان را انتخاب کنید.",
  );

export const idSchema = z.string().min(1).max(64);

export const addressSchema = z.object({
  receiverName: text(80, "نام تحویل‌گیرنده را وارد کنید."),
  receiverPhone: phoneSchema,
  province: provinceSchema,
  city: text(60, "شهر را وارد کنید."),
  street: withDigits(
    text(300, "نشانی را وارد کنید.").min(
      5,
      "نشانی را کامل‌تر بنویسید: خیابان، کوچه.",
    ),
  ),
  plaque: withDigits(text(10, "پلاک را وارد کنید.")),
  unit: withDigits(optionalText(10)),
  postalCode: withDigits(
    z
      .string()
      .transform((value) => value.replace(/[\s-]/g, ""))
      .pipe(
        z
          .string()
          .regex(/^\d{10}$/, "کد پستی ۱۰ رقم است.")
          .refine(
            (code) => !code.startsWith("0") && !/^(\d)\1+$/.test(code),
            "کد پستی معتبر نیست.",
          ),
      ),
  ),
}) satisfies z.ZodType<AddressDetails, unknown>;

export type AddressInput = z.input<typeof addressSchema>;

const MAX_PRICE = 10_000_000_000;
const amountSchema = z.number().int().min(0).max(MAX_PRICE, "مبلغ زیاد است.");

/** "شیراز، مرودشت" */
const cityListSchema = z.string().transform((value) => [
  ...new Set(
    value
      .split(/[,،؛;\n]/)
      .map((city) => city.trim())
      .filter(Boolean),
  ),
]);

export const shippingMethodSchema = z
  .object({
    title: text(60, "نام روش ارسال را وارد کنید."),
    note: optionalText(120),
    area: z.enum(SHIPPING_AREAS),
    provinces: z.array(provinceSchema),
    cities: cityListSchema.pipe(z.array(z.string().max(60)).max(200)),
    priceType: z.enum(SHIPPING_PRICE_TYPES),
    price: amountSchema.nullable(),
    freeFrom: amountSchema.nullable(),
    isActive: z.boolean(),
  })
  .superRefine((method, ctx) => {
    const problem = (path: string, message: string) =>
      ctx.addIssue({ code: "custom", path: [path], message });
    if (method.area === "provinces" && method.provinces.length === 0)
      problem("provinces", "دست‌کم یک استان را انتخاب کنید.");
    if (method.area === "cities" && method.cities.length === 0)
      problem("cities", "نام دست‌کم یک شهر را وارد کنید.");
    if (method.priceType === "fixed" && method.price === null)
      problem("price", "هزینه را وارد کنید. برای ارسال رایگان عدد ۰ بنویسید.");
  })
  // What doesn't belong to the choices made isn't kept.
  .transform((method): ShippingMethodDetails => ({
    ...method,
    provinces: method.area === "provinces" ? method.provinces : [],
    cities: method.area === "cities" ? method.cities : [],
    price: method.priceType === "fixed" ? (method.price ?? 0) : 0,
    freeFrom: method.priceType === "fixed" ? method.freeFrom : null,
  }));

export type ShippingMethodInput = z.input<typeof shippingMethodSchema>;
