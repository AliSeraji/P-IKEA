import type { ReactNode } from "react";
import { OrderStatusBadge } from "@/components/common/order-status-badge";
import { formatDate, toPersianDigits } from "@/lib/format";
import type { Order } from "@/types/order";
import { AddressText } from "./address-text";
import { OrderItems } from "./order-items";
import { OrderSummary, SUMMARY_COLUMNS } from "./order-summary";
import { Section } from "./section";

type OrderViewProps = {
  order: Order;
  trackingCode?: string | null;
  /** The outcome, above everything. */
  message: ReactNode;
  /** Under the summary. */
  actions: ReactNode;
};

/** A placed order: what, where to and how much. */
export function OrderView({
  order,
  trackingCode,
  message,
  actions,
}: OrderViewProps) {
  const facts = [
    { label: "شماره سفارش", value: toPersianDigits(order.number) },
    { label: "تاریخ", value: formatDate(order.createdAt) },
    { label: "وضعیت", value: <OrderStatusBadge status={order.status} /> },
    trackingCode && {
      label: "کد پیگیری پرداخت",
      value: (
        <span dir="ltr" className="break-all">
          {trackingCode}
        </span>
      ),
    },
  ].filter((fact) => !!fact);

  return (
    <div className={SUMMARY_COLUMNS}>
      <div>
        <div className="flex flex-col gap-[16px] pb-[24px]">
          {message}
          <dl className="grid grid-cols-2 gap-[16px] md:grid-cols-4">
            {facts.map(({ label, value }) => (
              <div key={label}>
                <dt className="text-[13px]/[24px] text-muted-foreground">
                  {label}
                </dt>
                <dd className="text-[14px]/[26px] font-bold">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <Section title="تحویل به">
          <AddressText address={order.address} />
          <p className="mt-[8px] text-[14px]/[26px]">
            {order.shipping.title}
            {order.shipping.note && ` · ${order.shipping.note}`}
          </p>
        </Section>
        <Section title="کالاها">
          <OrderItems items={order.items} />
        </Section>
      </div>
      <OrderSummary
        count={order.items.reduce((sum, { quantity }) => sum + quantity, 0)}
        subtotal={order.subtotal}
        shipping={order.shipping}
      >
        <div className="mt-[20px] flex flex-col gap-[12px]">{actions}</div>
      </OrderSummary>
    </div>
  );
}
