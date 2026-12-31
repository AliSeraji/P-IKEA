"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { ChoiceCard } from "@/components/common/choice-card";
import { FormAlert } from "@/components/common/form-alert";
import { TestNotice } from "@/components/common/test-notice";
import { ADDRESS_PATH } from "@/lib/checkout/paths";
import { formatShippingPrice } from "@/lib/checkout/shipping";
import type { Address, OrderItem, OrderShipping } from "@/types/order";
import { placeOrderAction } from "../actions";
import { usePay } from "../use-pay";
import { AddressText } from "./address-text";
import { MainButton } from "./main-button";
import { OrderItems } from "./order-items";
import { OrderSummary, SUMMARY_COLUMNS } from "./order-summary";
import { Section } from "./section";

const LINK =
  "flex min-h-[44px] items-center rounded-[4px] text-[14px]/[20px] underline underline-offset-[6px] outline-none focus-visible:ring-2 focus-visible:ring-ring";

type PaymentStepProps = {
  address: Address;
  /** Offered for this address, with the price for this order. */
  methods: (OrderShipping & { id: string })[];
  items: OrderItem[];
  count: number;
  subtotal: number;
  isTestPayment: boolean;
};

export function PaymentStep({
  address,
  methods,
  items,
  count,
  subtotal,
  isTestPayment,
}: PaymentStepProps) {
  const groupName = useId();
  const { pay, isPending, error } = usePay();
  const [chosenId, setChosenId] = useState<string | null>(null);
  const method = methods.find(({ id }) => id === chosenId) ?? methods[0];

  return (
    <div className={SUMMARY_COLUMNS}>
      <div>
        <Section
          title="تحویل به"
          action={
            <Link href={ADDRESS_PATH} className={LINK}>
              تغییر آدرس
            </Link>
          }
        >
          <AddressText address={address} />
        </Section>

        <Section title="روش ارسال">
          {methods.length === 0 ? (
            <p className="text-[14px]/[26px]">
              فعلاً به این آدرس ارسال نداریم. اگر آدرس دیگری دارید، آن را انتخاب
              کنید.
            </p>
          ) : (
            <fieldset className="flex flex-col gap-[12px]">
              <legend className="sr-only">روش ارسال</legend>
              {methods.map(({ id, title, note, priceType, price }) => (
                <ChoiceCard
                  key={id}
                  name={groupName}
                  checked={id === method?.id}
                  onChange={() => setChosenId(id)}
                >
                  <span className="flex flex-wrap items-baseline justify-between gap-x-[16px] text-[14px]/[26px]">
                    <span className="font-bold">{title}</span>
                    <span className="font-price">
                      {formatShippingPrice(priceType, price)}
                    </span>
                  </span>
                  {(note || priceType === "on_delivery") && (
                    <span className="block text-[13px]/[24px] text-muted-foreground">
                      {[
                        note,
                        priceType === "on_delivery" &&
                          "هزینه ارسال را هنگام تحویل به باربری می‌پردازید.",
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  )}
                </ChoiceCard>
              ))}
            </fieldset>
          )}
        </Section>

        <Section title="کالاها">
          <OrderItems items={items} />
        </Section>
      </div>

      <OrderSummary
        count={count}
        subtotal={subtotal}
        shipping={method ?? null}
        shippingNote="نامشخص"
      >
        <div className="mt-[20px] flex flex-col gap-[12px]">
          {isTestPayment && (
            <TestNotice>
              پرداخت آزمایشی است: پولی جابه‌جا نمی‌شود و کالایی ارسال نمی‌شود.
            </TestNotice>
          )}
          <MainButton
            isPending={isPending}
            disabled={!method}
            onClick={() => {
              if (!method) return;
              pay(() =>
                placeOrderAction({
                  addressId: address.id,
                  shippingMethodId: method.id,
                  expectedTotal: subtotal + method.price,
                }),
              );
            }}
          >
            ثبت سفارش و پرداخت
          </MainButton>
          <FormAlert message={error} />
        </div>
      </OrderSummary>
    </div>
  );
}
