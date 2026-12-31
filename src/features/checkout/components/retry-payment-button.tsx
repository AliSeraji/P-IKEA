"use client";

import { FormAlert } from "@/components/common/form-alert";
import { payOrderAction } from "../actions";
import { usePay } from "../use-pay";
import { MainButton } from "./main-button";

export function RetryPaymentButton({ orderId }: { orderId: string }) {
  const { pay, isPending, error } = usePay();
  return (
    <>
      <MainButton
        isPending={isPending}
        onClick={() => pay(() => payOrderAction(orderId))}
      >
        پرداخت دوباره
      </MainButton>
      <FormAlert message={error} />
    </>
  );
}
