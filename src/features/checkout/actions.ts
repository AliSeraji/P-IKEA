"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/dal";
import type { CheckoutFailure, PayResult } from "@/lib/checkout/orders";
import {
  type AddressInput,
  addressSchema,
  idSchema,
} from "@/lib/checkout/schemas";

// Everything that opens the database is imported on demand: it isn't there while login is off.

const MAX_ADDRESSES = 20;

const failure = (error: string): CheckoutFailure => ({ ok: false, error });
const LOGGED_OUT = failure("زمان ورود شما تمام شده است. دوباره وارد شوید.");
const INVALID = failure("اطلاعات وارد شده معتبر نیست.");

/** Saves a new address, or changes the one with this id. */
export async function saveAddressAction(
  addressId: string | null,
  input: AddressInput,
): Promise<{ ok: true; addressId: string } | CheckoutFailure> {
  const user = await getCurrentUser();
  if (!user) return LOGGED_OUT;
  const id = idSchema.nullable().safeParse(addressId);
  const address = addressSchema.safeParse(input);
  if (!id.success) return INVALID;
  if (!address.success)
    return failure(address.error.issues[0]?.message ?? INVALID.error);

  const { addressRepository } = await import("@/lib/repositories/shop");
  if (id.data) {
    const updated = await addressRepository.update(
      user.id,
      id.data,
      address.data,
    );
    if (!updated) return failure("این آدرس پیدا نشد.");
    refresh();
    return { ok: true, addressId: updated.id };
  }
  const saved = await addressRepository.list(user.id);
  if (saved.length >= MAX_ADDRESSES)
    return failure(
      "تعداد آدرس‌ها زیاد است. یکی از آدرس‌های قبلی را ویرایش کنید.",
    );
  const created = await addressRepository.create(user.id, address.data);
  refresh();
  return { ok: true, addressId: created.id };
}

const placeOrderSchema = z.object({
  addressId: idSchema,
  shippingMethodId: idSchema,
  expectedTotal: z.number().int().min(0),
});

export async function placeOrderAction(
  input: z.input<typeof placeOrderSchema>,
): Promise<PayResult> {
  const user = await getCurrentUser();
  if (!user) return LOGGED_OUT;
  const parsed = placeOrderSchema.safeParse(input);
  if (!parsed.success) return INVALID;
  const { placeOrder } = await import("@/lib/checkout/orders");
  const result = await placeOrder(user, parsed.data);
  if (!result.ok && result.isOutdated) refresh();
  return result;
}

export async function payOrderAction(orderId: string): Promise<PayResult> {
  const user = await getCurrentUser();
  if (!user) return LOGGED_OUT;
  const id = idSchema.safeParse(orderId);
  if (!id.success) return INVALID;
  const { payOrder } = await import("@/lib/checkout/orders");
  return payOrder(user, id.data);
}
