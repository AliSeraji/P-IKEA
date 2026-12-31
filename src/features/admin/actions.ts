"use server";

import { refresh } from "next/cache";
import { getCurrentUser } from "@/lib/auth/dal";
import {
  idSchema,
  type ShippingMethodInput,
  shippingMethodSchema,
} from "@/lib/checkout/schemas";

type AdminResult = { ok: true } | { ok: false; error: string };

const failure = (error: string): AdminResult => ({ ok: false, error });
const GONE = failure("این روش ارسال دیگر وجود ندارد.");
const INVALID = failure("اطلاعات وارد شده معتبر نیست.");

/** Every admin action goes through this: the page being hidden protects nothing. */
async function asAdmin(run: () => Promise<AdminResult>): Promise<AdminResult> {
  const user = await getCurrentUser();
  if (user?.role !== "admin")
    return failure("فقط مدیر فروشگاه می‌تواند این کار را انجام دهد.");
  const result = await run();
  // Also when it failed: the list on screen may be out of date.
  refresh();
  return result;
}

const loadRepository = async () =>
  (await import("@/lib/repositories/shop")).shippingMethodRepository;

/** Saves a new shipping method, or changes the one with this id. */
export async function saveShippingMethodAction(
  methodId: string | null,
  input: ShippingMethodInput,
): Promise<AdminResult> {
  return asAdmin(async () => {
    const id = idSchema.nullable().safeParse(methodId);
    const method = shippingMethodSchema.safeParse(input);
    if (!id.success) return INVALID;
    if (!method.success) return failure(method.error.issues[0]?.message ?? "");
    const repository = await loadRepository();
    if (id.data)
      return (await repository.update(id.data, method.data))
        ? { ok: true }
        : GONE;
    await repository.create(method.data);
    return { ok: true };
  });
}

export async function setShippingMethodActiveAction(
  methodId: string,
  isActive: boolean,
): Promise<AdminResult> {
  return asAdmin(async () => {
    const id = idSchema.safeParse(methodId);
    if (!id.success || typeof isActive !== "boolean") return INVALID;
    const repository = await loadRepository();
    return (await repository.update(id.data, { isActive }))
      ? { ok: true }
      : GONE;
  });
}

export async function deleteShippingMethodAction(
  methodId: string,
): Promise<AdminResult> {
  return asAdmin(async () => {
    const id = idSchema.safeParse(methodId);
    if (!id.success) return INVALID;
    await (await loadRepository()).remove(id.data);
    return { ok: true };
  });
}
