"use client";

import { Pencil, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { ChoiceCard } from "@/components/common/choice-card";
import { Button } from "@/components/ui/button";
import { paymentPath } from "@/lib/checkout/paths";
import type { Address } from "@/types/order";
import { AddressForm, type Receiver } from "./address-form";
import { AddressText } from "./address-text";
import { MainButton } from "./main-button";
import { OrderSummary, SUMMARY_COLUMNS } from "./order-summary";

type AddressStepProps = {
  addresses: Address[];
  receiver: Receiver;
  count: number;
  subtotal: number;
};

export function AddressStep({
  addresses,
  receiver,
  count,
  subtotal,
}: AddressStepProps) {
  const router = useRouter();
  const groupName = useId();
  const [chosenId, setChosenId] = useState<string | null>(null);
  const [edited, setEdited] = useState<Address | "new" | null>(null);

  const chosen = addresses.find(({ id }) => id === chosenId) ?? addresses[0];
  const form = edited ?? (chosen ? null : "new");

  function handleSaved(addressId: string) {
    setChosenId(addressId);
    setEdited(null);
    router.push(paymentPath(addressId));
  }

  return (
    <div className={SUMMARY_COLUMNS}>
      <div className="flex flex-col gap-[12px]">
        {form ? (
          <AddressForm
            key={form === "new" ? "new" : form.id}
            address={form === "new" ? null : form}
            receiver={receiver}
            onSaved={handleSaved}
            onCancel={chosen && (() => setEdited(null))}
          />
        ) : (
          <>
            <fieldset className="flex flex-col gap-[12px]">
              <legend className="sr-only">آدرس تحویل</legend>
              {addresses.map((address) => (
                <div key={address.id} className="relative">
                  <ChoiceCard
                    name={groupName}
                    checked={address.id === chosen?.id}
                    onChange={() => setChosenId(address.id)}
                    className="pe-[60px]"
                  >
                    <AddressText address={address} />
                  </ChoiceCard>
                  <Button
                    variant="ghost"
                    aria-label={`ویرایش آدرس ${address.receiverName}`}
                    title="ویرایش"
                    onClick={() => setEdited(address)}
                    className="absolute inset-e-[8px] top-[8px] size-[44px] text-muted-foreground"
                  >
                    <Pencil aria-hidden strokeWidth={1.5} />
                  </Button>
                </div>
              ))}
            </fieldset>
            <Button
              variant="outline"
              onClick={() => setEdited("new")}
              className="h-[44px] self-start rounded-[4px] px-[16px] dark:bg-transparent"
            >
              <Plus aria-hidden />
              افزودن آدرس جدید
            </Button>
          </>
        )}
      </div>

      <OrderSummary count={count} subtotal={subtotal} shipping={null}>
        {!form && chosen && (
          <MainButton asChild className="mt-[20px]">
            <Link href={paymentPath(chosen.id)}>ادامه و انتخاب ارسال</Link>
          </MainButton>
        )}
      </OrderSummary>
    </div>
  );
}
