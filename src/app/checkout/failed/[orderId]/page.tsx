import { CircleAlert } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CART_PATH } from "@/features/cart/cart";
import { CheckoutPage } from "@/features/checkout/components/checkout-page";
import { MainButton } from "@/features/checkout/components/main-button";
import { OrderView } from "@/features/checkout/components/order-view";
import { RetryPaymentButton } from "@/features/checkout/components/retry-payment-button";
import { requireUser } from "@/lib/auth/dal";
import { orderFailedPath, orderSuccessPath } from "@/lib/checkout/paths";
import { buildMetadata, titles } from "@/lib/seo/metadata";

const TITLE = "سفارش پرداخت نشده است";

export const metadata = buildMetadata({
  title: titles.page(TITLE),
  description: "پرداخت سفارش انجام نشد.",
  path: "/checkout/failed",
  noindex: true,
});

async function Content({
  params,
}: Pick<PageProps<"/checkout/failed/[orderId]">, "params">) {
  const { orderId } = await params;
  const user = await requireUser(orderFailedPath(orderId));
  const { orderRepository } = await import("@/lib/repositories/shop");
  const order = await orderRepository.find(user.id, orderId);
  if (!order) notFound();
  if (order.status !== "pending_payment") redirect(orderSuccessPath(orderId));

  return (
    <OrderView
      order={order}
      message={
        <p className="flex items-start gap-[10px] text-[15px]/[28px]">
          <CircleAlert
            aria-hidden
            strokeWidth={1.5}
            className="size-[28px] shrink-0 text-destructive"
          />
          پرداخت این سفارش کامل نشد. کالاها هنوز در سبد خرید شما هستند و
          می‌توانید دوباره پرداخت کنید.
        </p>
      }
      actions={
        <>
          <RetryPaymentButton orderId={orderId} />
          <MainButton asChild variant="outline" className="dark:bg-transparent">
            <Link href={CART_PATH}>بازگشت به سبد خرید</Link>
          </MainButton>
        </>
      }
    />
  );
}

export default function OrderFailedPage({
  params,
}: PageProps<"/checkout/failed/[orderId]">) {
  return (
    <CheckoutPage title={TITLE}>
      <Content params={params} />
    </CheckoutPage>
  );
}
