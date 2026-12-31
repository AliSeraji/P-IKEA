import { Check } from "lucide-react";
import Link from "next/link";
import { type ReactNode, Suspense } from "react";
import { Loader } from "@/components/common/loader";
import { LightPage } from "@/components/layout/light-page";
import { CART_LABEL, CART_PATH } from "@/features/cart/cart";
import { ADDRESS_PATH } from "@/lib/checkout/paths";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

const STEPS = [
  { label: CART_LABEL, href: CART_PATH },
  { label: "آدرس", href: ADDRESS_PATH },
  { label: "پرداخت", href: null },
] as const;

type Step = 1 | 2;

function Steps({ current }: { current: Step }) {
  return (
    <nav aria-label="مراحل خرید">
      <ol className="flex items-center gap-[8px] text-[13px]/[20px] md:gap-[12px] md:text-[14px]">
        {STEPS.map(({ label, href }, index) => {
          const isDone = index < current;
          const number = (
            <span
              className={cn(
                "grid size-[24px] shrink-0 place-items-center rounded-full border text-[12px] leading-none",
                index <= current
                  ? "border-foreground bg-foreground text-background"
                  : "border-divider",
              )}
            >
              {isDone ? (
                <Check aria-hidden className="size-[14px]" />
              ) : (
                formatNumber(index + 1)
              )}
            </span>
          );
          return (
            <li
              key={label}
              aria-current={index === current ? "step" : undefined}
              className="flex items-center gap-[8px] md:gap-[12px]"
            >
              {index > 0 && (
                <span
                  aria-hidden
                  className="h-px w-[16px] bg-divider md:w-[40px]"
                />
              )}
              {isDone && href ? (
                <Link
                  href={href}
                  className="flex min-h-[44px] items-center gap-[8px] rounded-[4px] underline-offset-[6px] outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {number}
                  {label}
                </Link>
              ) : (
                <span
                  className={cn(
                    "flex min-h-[44px] items-center gap-[8px]",
                    index === current ? "font-bold" : "text-muted-foreground",
                  )}
                >
                  {number}
                  {label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

type CheckoutPageProps = {
  title: string;
  /** Left out once the order is placed. */
  step?: Step;
  children: ReactNode;
};

/** The frame of every checkout page. The content waits for the session. */
export function CheckoutPage({ title, step, children }: CheckoutPageProps) {
  return (
    <LightPage>
      <div className="mx-auto flex max-w-[1280px] flex-col gap-[16px] px-4 pt-3 pb-12 md:gap-[24px] md:px-6 md:pt-6 md:pb-20">
        {step && <Steps current={step} />}
        <h1 className="text-[20px]/[28px] font-extrabold md:text-[30px]/[36px]">
          {title}
        </h1>
        <Suspense fallback={<Loader variant="section" />}>{children}</Suspense>
      </div>
    </LightPage>
  );
}
