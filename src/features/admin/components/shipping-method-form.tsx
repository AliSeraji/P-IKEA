"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useId } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { AmountInput } from "@/components/common/amount-input";
import { ChoiceCard } from "@/components/common/choice-card";
import { FormAlert } from "@/components/common/form-alert";
import { SubmitButton } from "@/components/common/submit-button";
import { TextField } from "@/components/common/text-field";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { useActionRequest } from "@/hooks/use-action-request";
import { PROVINCES } from "@/lib/checkout/provinces";
import {
  type ShippingMethodInput,
  shippingMethodSchema,
} from "@/lib/checkout/schemas";
import type {
  ShippingArea,
  ShippingMethod,
  ShippingMethodDetails,
  ShippingPriceType,
} from "@/types/order";
import { saveShippingMethodAction } from "../actions";

const AREAS: Record<ShippingArea, { title: string; note: string }> = {
  cities: { title: "شهرهای مشخص", note: "مثلاً فقط شیراز" },
  provinces: { title: "استان‌های مشخص", note: "مثلاً کل استان فارس" },
  country: { title: "همه ایران", note: "هر آدرسی در کشور" },
};

const PRICE_TYPES: Record<ShippingPriceType, { title: string; note: string }> =
  {
    fixed: { title: "مبلغ ثابت", note: "به مبلغ سفارش اضافه می‌شود" },
    on_delivery: {
      title: "پس‌کرایه",
      note: "مشتری هنگام تحویل به باربری می‌پردازد",
    },
  };

const LEGEND = "mb-[8px] text-[14px]/[20px] font-medium";

type ShippingMethodFormProps = {
  /** Null for a new one. */
  method: ShippingMethod | null;
  onDone: () => void;
};

export function ShippingMethodForm({
  method,
  onDone,
}: ShippingMethodFormProps) {
  const groupId = useId();
  const { pending, error, run } = useActionRequest();
  const form = useForm<ShippingMethodInput, unknown, ShippingMethodDetails>({
    resolver: zodResolver(shippingMethodSchema),
    defaultValues: {
      title: method?.title ?? "",
      note: method?.note ?? "",
      area: method?.area ?? "cities",
      provinces: method?.provinces ?? [],
      cities: method?.cities.join("، ") ?? "",
      priceType: method?.priceType ?? "fixed",
      price: method?.price ?? null,
      freeFrom: method?.freeFrom ?? null,
      isActive: method?.isActive ?? true,
    },
  });
  const { errors } = form.formState;
  const [area, priceType] = useWatch({
    control: form.control,
    name: ["area", "priceType"],
  });

  // The raw values are sent, because the server checks and converts them again.
  const onSubmit = form.handleSubmit(() =>
    run(
      () => saveShippingMethodAction(method?.id ?? null, form.getValues()),
      (result) => {
        if (result.ok) onDone();
      },
    ),
  );

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      aria-label={method ? "ویرایش روش ارسال" : "روش ارسال جدید"}
      className="flex flex-col gap-[24px] rounded-[4px] border border-divider p-[16px] md:p-[24px]"
    >
      <h2 className="text-[16px]/[28px] font-bold">
        {method ? "ویرایش روش ارسال" : "روش ارسال جدید"}
      </h2>

      <div className="grid items-start gap-[20px] sm:grid-cols-2">
        <TextField
          label="نام (مشتری آن را می‌بیند)"
          placeholder="مثلاً پیک فروشگاه"
          error={errors.title?.message}
          {...form.register("title")}
        />
        <TextField
          label="توضیح یا زمان تحویل (اختیاری)"
          placeholder="مثلاً تحویل در ۲ روز کاری"
          error={errors.note?.message}
          {...form.register("note")}
        />
      </div>

      <fieldset>
        <legend className={LEGEND}>کجا ارسال می‌شود؟</legend>
        <div className="grid gap-[12px] sm:grid-cols-3">
          {(Object.keys(AREAS) as ShippingArea[]).map((value) => (
            <ChoiceCard key={value} value={value} {...form.register("area")}>
              <span className="block text-[14px]/[26px] font-bold">
                {AREAS[value].title}
              </span>
              <span className="block text-[13px]/[22px] text-muted-foreground">
                {AREAS[value].note}
              </span>
            </ChoiceCard>
          ))}
        </div>
        {area === "cities" && (
          <div className="mt-[16px]">
            <TextField
              label="نام شهرها، با ویرگول جدا کنید"
              placeholder="شیراز، مرودشت"
              error={errors.cities?.message}
              {...form.register("cities")}
            />
          </div>
        )}
        {area === "provinces" && (
          <div
            role="group"
            aria-label="استان‌ها"
            className="mt-[16px] grid grid-cols-2 gap-x-[16px] sm:grid-cols-3 xl:grid-cols-4"
          >
            {PROVINCES.map((province) => (
              <label
                key={province}
                className="flex min-h-[40px] cursor-pointer items-center gap-[8px] text-[14px]/[20px]"
              >
                <input
                  type="checkbox"
                  value={province}
                  className="size-[18px] shrink-0 cursor-pointer accent-foreground"
                  {...form.register("provinces")}
                />
                {province}
              </label>
            ))}
          </div>
        )}
        {area === "provinces" && (
          <FieldError>{errors.provinces?.message}</FieldError>
        )}
      </fieldset>

      <fieldset aria-describedby={errors.price ? groupId : undefined}>
        <legend className={LEGEND}>هزینه ارسال</legend>
        <div className="grid gap-[12px] sm:grid-cols-2">
          {(Object.keys(PRICE_TYPES) as ShippingPriceType[]).map((value) => (
            <ChoiceCard
              key={value}
              value={value}
              {...form.register("priceType")}
            >
              <span className="block text-[14px]/[26px] font-bold">
                {PRICE_TYPES[value].title}
              </span>
              <span className="block text-[13px]/[22px] text-muted-foreground">
                {PRICE_TYPES[value].note}
              </span>
            </ChoiceCard>
          ))}
        </div>
        {priceType === "fixed" && (
          <>
            <div className="mt-[16px] grid items-start gap-[20px] sm:grid-cols-2">
              <Controller
                control={form.control}
                name="price"
                render={({ field }) => (
                  <AmountInput
                    label="مبلغ (تومان)، ۰ یعنی رایگان"
                    amount={field.value}
                    onAmountChange={field.onChange}
                    allowsZero
                    isInvalid={Boolean(errors.price)}
                  />
                )}
              />
              <Controller
                control={form.control}
                name="freeFrom"
                render={({ field }) => (
                  <AmountInput
                    label="رایگان برای خرید بالای (تومان)، اختیاری"
                    amount={field.value}
                    onAmountChange={field.onChange}
                  />
                )}
              />
            </div>
            <FieldError id={groupId} className="mt-[8px]">
              {errors.price?.message ?? errors.freeFrom?.message}
            </FieldError>
          </>
        )}
      </fieldset>

      <FormAlert message={error} />
      <div className="flex flex-wrap gap-[12px]">
        <SubmitButton
          pending={pending}
          className="h-[44px] rounded-[4px] px-[24px]"
        >
          ذخیره
        </SubmitButton>
        <Button
          type="button"
          variant="ghost"
          onClick={onDone}
          className="h-[44px] rounded-[4px] px-[20px]"
        >
          انصراف
        </Button>
      </div>
    </form>
  );
}
