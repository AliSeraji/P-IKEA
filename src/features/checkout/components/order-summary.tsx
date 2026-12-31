import type { ReactNode } from "react";
import { formatShippingPrice } from "@/lib/checkout/shipping";
import { formatNumber, formatToman } from "@/lib/format";
import type { OrderShipping } from "@/types/order";

/** The same box on the cart page, in checkout and on an order. */
export const SUMMARY_BOX =
  "rounded-[4px] border border-divider p-[20px] md:p-[24px] lg:sticky lg:top-[84px]";

/** Content with the summary beside it from `lg` up. */
export const SUMMARY_COLUMNS =
  "grid gap-[24px] lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-[48px]";

type OrderSummaryProps = {
  /** Pieces, not lines. */
  count: number;
  subtotal: number;
  /** Null while it isn't chosen; `shippingNote` then says why. */
  shipping: Pick<OrderShipping, "priceType" | "price"> | null;
  shippingNote?: string;
  /** The next step. */
  children?: ReactNode;
};

export function OrderSummary({
  count,
  subtotal,
  shipping,
  shippingNote = "در مرحله بعد محاسبه می‌شود",
  children,
}: OrderSummaryProps) {
  const isShippingUnknown =
    shipping === null || shipping.priceType === "on_delivery";

  return (
    <section aria-label="خلاصه سفارش" className={SUMMARY_BOX}>
      <h2 className="text-[18px]/[28px] font-bold">خلاصه سفارش</h2>
      <dl className="mt-[16px] flex flex-col gap-[12px] text-[14px]/[24px]">
        <div className="flex flex-wrap justify-between gap-x-[16px]">
          <dt className="text-muted-foreground">
            قیمت کالاها ({formatNumber(count)})
          </dt>
          <dd className="font-price">{formatToman(subtotal)}</dd>
        </div>
        <div className="flex flex-wrap justify-between gap-x-[16px]">
          <dt className="text-muted-foreground">هزینه ارسال</dt>
          <dd>
            {shipping
              ? formatShippingPrice(shipping.priceType, shipping.price)
              : shippingNote}
          </dd>
        </div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-[16px] border-t border-divider pt-[16px]">
          <dt className="text-[16px]/[28px] font-bold">
            جمع کل
            {isShippingUnknown && (
              <span className="block text-[13px]/[20px] font-normal text-muted-foreground">
                بدون هزینه ارسال
              </span>
            )}
          </dt>
          <dd className="font-price text-[20px]/[32px] font-medium">
            {formatToman(subtotal + (shipping?.price ?? 0))}
          </dd>
        </div>
      </dl>
      {children}
    </section>
  );
}
