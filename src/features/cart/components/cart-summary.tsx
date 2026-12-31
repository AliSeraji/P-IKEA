"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ReactNode, useId, useState, useTransition } from "react";
import { FormAlert } from "@/components/common/form-alert";
import { Skeleton } from "@/components/ui/skeleton";
import { MainButton } from "@/features/checkout/components/main-button";
import {
  OrderSummary,
  SUMMARY_BOX,
} from "@/features/checkout/components/order-summary";
import { authRedirectPath } from "@/lib/auth/redirect";
import { ADDRESS_PATH } from "@/lib/checkout/paths";
import { useAppStore } from "@/store";
import { flushCart } from "../cart-sync";

const CONTINUE_LABEL = "ادامه فرآیند خرید";

function DisabledButton({ children }: { children: ReactNode }) {
  const noteId = useId();
  return (
    <>
      <MainButton disabled aria-describedby={noteId}>
        {CONTINUE_LABEL}
      </MainButton>
      <p
        id={noteId}
        className="mt-[8px] text-center text-[13px]/[22px] text-muted-foreground"
      >
        {children}
      </p>
    </>
  );
}

/** Checkout reads the cart on the server, so the last changes must have arrived there. */
function ContinueButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function goOn() {
    setError(null);
    startTransition(async () => {
      try {
        await flushCart();
        router.push(ADDRESS_PATH);
      } catch {
        setError(
          "ارتباط با سرور برقرار نشد. اتصال اینترنت را بررسی کنید و دوباره تلاش کنید.",
        );
      }
    });
  }

  return (
    <div className="flex flex-col gap-[12px]">
      <MainButton isPending={isPending} onClick={goOn}>
        {CONTINUE_LABEL}
      </MainButton>
      <FormAlert message={error} />
    </div>
  );
}

type CartSummaryProps = {
  /** Pieces that can be ordered. */
  count: number;
  subtotal: number;
  /** More of something in the cart than one can order. */
  hasTooMany: boolean;
  isCheckoutOpen: boolean;
};

export function CartSummary({
  count,
  subtotal,
  hasTooMany,
  isCheckoutOpen,
}: CartSummaryProps) {
  const isGuest = useAppStore((state) => state.user === null);

  function renderButton() {
    if (!isCheckoutOpen)
      return <DisabledButton>ثبت سفارش آنلاین هنوز فعال نیست.</DisabledButton>;
    if (hasTooMany)
      return (
        <DisabledButton>
          برای ادامه، تعداد کالایی را که بیش از موجودی است کم کنید.
        </DisabledButton>
      );
    if (isGuest)
      return (
        <MainButton asChild>
          <Link href={authRedirectPath(ADDRESS_PATH)}>{CONTINUE_LABEL}</Link>
        </MainButton>
      );
    return <ContinueButton />;
  }

  return (
    <OrderSummary count={count} subtotal={subtotal} shipping={null}>
      <div className="mt-[20px]">{renderButton()}</div>
    </OrderSummary>
  );
}

export function CartSummarySkeleton() {
  return (
    <div className={SUMMARY_BOX}>
      <Skeleton className="h-[20px] w-1/2 rounded-[4px]" />
      <Skeleton className="mt-[28px] h-[16px] w-full rounded-[4px]" />
      <Skeleton className="mt-[20px] h-[16px] w-full rounded-[4px]" />
      <Skeleton className="mt-[36px] h-[24px] w-full rounded-[4px]" />
      <Skeleton className="mt-[44px] h-[52px] w-full rounded-[2px]" />
    </div>
  );
}
