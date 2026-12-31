import {
  ORDER_STATUS_LABELS,
  type OrderStatusTone,
} from "@/lib/checkout/order-status";
import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/types/order";

const TONES: Record<OrderStatusTone, string> = {
  waiting: "bg-stock-low-from text-stock-low",
  active: "bg-stock-in-from text-stock-in",
  done: "bg-foreground text-background",
  off: "bg-muted text-muted-foreground",
};

/** For light pages. */
export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const { label, tone } = ORDER_STATUS_LABELS[status];
  return (
    <span
      className={cn(
        "inline-flex h-[24px] items-center rounded-full px-[10px] text-[12px] leading-none whitespace-nowrap",
        TONES[tone],
      )}
    >
      {label}
    </span>
  );
}
