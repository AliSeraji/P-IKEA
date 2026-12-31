"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { FormAlert } from "@/components/common/form-alert";
import { SelectField } from "@/components/common/select-field";
import { SubmitButton } from "@/components/common/submit-button";
import { TextField } from "@/components/common/text-field";
import { Button } from "@/components/ui/button";
import { useActionRequest } from "@/hooks/use-action-request";
import { toNationalPhone } from "@/lib/auth/phone";
import { PROVINCES } from "@/lib/checkout/provinces";
import { type AddressInput, addressSchema } from "@/lib/checkout/schemas";
import { STORE_INFO } from "@/lib/config";
import type { Address, AddressDetails } from "@/types/order";
import { saveAddressAction } from "../actions";

/** Who is logged in, to fill in the receiver. */
export type Receiver = { name: string; phone: string };

type AddressFormProps = {
  /** Null for a new address. */
  address: Address | null;
  receiver: Receiver;
  onSaved: (addressId: string) => void;
  /** Left out when there is nothing to go back to. */
  onCancel?: () => void;
};

export function AddressForm({
  address,
  receiver,
  onSaved,
  onCancel,
}: AddressFormProps) {
  const { pending, error, run } = useActionRequest();
  const form = useForm<AddressInput, unknown, AddressDetails>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      receiverName: address?.receiverName ?? receiver.name,
      receiverPhone: toNationalPhone(address?.receiverPhone ?? receiver.phone),
      province: address?.province ?? STORE_INFO.region,
      city: address?.city ?? STORE_INFO.city,
      street: address?.street ?? "",
      plaque: address?.plaque ?? "",
      unit: address?.unit ?? "",
      postalCode: address?.postalCode ?? "",
    },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit((values) =>
    run(
      () =>
        saveAddressAction(address?.id ?? null, {
          ...values,
          unit: values.unit ?? "",
        }),
      (result) => {
        if ("addressId" in result) onSaved(result.addressId);
      },
    ),
  );

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      aria-label={address ? "ویرایش آدرس" : "آدرس جدید"}
      className="flex flex-col gap-[20px] rounded-[4px] border border-divider p-[16px] md:p-[24px]"
    >
      <h2 className="text-[16px]/[28px] font-bold">
        {address ? "ویرایش آدرس" : "آدرس جدید"}
      </h2>
      <div className="grid items-start gap-[20px] sm:grid-cols-2">
        <TextField
          label="نام و نام خانوادگی تحویل‌گیرنده"
          autoComplete="name"
          error={errors.receiverName?.message}
          {...form.register("receiverName")}
        />
        <TextField
          label="موبایل تحویل‌گیرنده"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          dir="ltr"
          className="text-end"
          error={errors.receiverPhone?.message}
          {...form.register("receiverPhone")}
        />
        <SelectField
          label="استان"
          options={PROVINCES}
          autoComplete="address-level1"
          error={errors.province?.message}
          {...form.register("province", {
            // The city that was filled in belongs to the province of the shop.
            onChange: () => {
              if (form.getValues("city") === STORE_INFO.city)
                form.setValue("city", "");
            },
          })}
        />
        <TextField
          label="شهر"
          autoComplete="address-level2"
          error={errors.city?.message}
          {...form.register("city")}
        />
        <div className="sm:col-span-2">
          <TextField
            label="نشانی (خیابان، کوچه)"
            autoComplete="street-address"
            error={errors.street?.message}
            {...form.register("street")}
          />
        </div>
        <div className="grid grid-cols-2 items-start gap-[20px]">
          <TextField
            label="پلاک"
            error={errors.plaque?.message}
            {...form.register("plaque")}
          />
          <TextField
            label="واحد (اختیاری)"
            error={errors.unit?.message}
            {...form.register("unit")}
          />
        </div>
        <TextField
          label="کد پستی (۱۰ رقم)"
          inputMode="numeric"
          autoComplete="postal-code"
          dir="ltr"
          className="text-end"
          error={errors.postalCode?.message}
          {...form.register("postalCode")}
        />
      </div>
      <FormAlert message={error} />
      <div className="flex flex-wrap gap-[12px]">
        <SubmitButton
          pending={pending}
          className="h-[44px] rounded-[4px] px-[24px]"
        >
          ذخیره و ادامه
        </SubmitButton>
        {onCancel && (
          <Button
            type="button"
            variant="ghost"
            onClick={onCancel}
            className="h-[44px] rounded-[4px] px-[20px]"
          >
            انصراف
          </Button>
        )}
      </div>
    </form>
  );
}
