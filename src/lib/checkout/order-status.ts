import type { Order, OrderStatus } from "@/types/order";
import { orderFailedPath, orderSuccessPath } from "./paths";

/** `waiting`: someone has to do something. `active`: on its way. */
export type OrderStatusTone = "waiting" | "active" | "done" | "off";

/** One wording for customers and admins. */
export const ORDER_STATUS_LABELS: Record<
  OrderStatus,
  { label: string; tone: OrderStatusTone }
> = {
  pending_payment: { label: "در انتظار پرداخت", tone: "waiting" },
  paid: { label: "پرداخت‌شده", tone: "active" },
  processing: { label: "در حال آماده‌سازی", tone: "active" },
  shipped: { label: "ارسال‌شده", tone: "active" },
  delivered: { label: "تحویل‌شده", tone: "done" },
  cancelled: { label: "لغوشده", tone: "off" },
};

export function orderPath({ id, status }: Pick<Order, "id" | "status">) {
  return status === "pending_payment"
    ? orderFailedPath(id)
    : orderSuccessPath(id);
}
