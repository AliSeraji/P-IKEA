import { CircleCheck } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CheckoutPage } from "@/features/checkout/components/checkout-page";
import { MainButton } from "@/features/checkout/components/main-button";
import { OrderView } from "@/features/checkout/components/order-view";
import { TestNotice } from "@/components/common/test-notice";
import { requireUser } from "@/lib/auth/dal";
import { orderFailedPath, orderSuccessPath } from "@/lib/checkout/paths";
import { buildMetadata, titles } from "@/lib/seo/metadata";

const TITLE = "سفارش شما";

export const metadata = buildMetadata({
  title: titles.page(TITLE),
  description: "جزئیات و وضعیت سفارش.",
  path: "/checkout/success",
  noindex: true,
});

async function Content({
  params,
}: Pick<PageProps<"/checkout/success/[orderId]">, "params">) {
  const { orderId } = await params;
  const user = await requireUser(orderSuccessPath(orderId));
  const [{ orderRepository }, { findPaymentProvider }] = await Promise.all([
    import("@/lib/repositories/shop"),
    import("@/lib/checkout/payment"),
  ]);
  const order = await orderRepository.find(user.id, orderId);
  if (!order) notFound();
  if (order.status === "pending_payment") redirect(orderFailedPath(orderId));
  const payment = await orderRepository.findSucceededPayment(orderId);
  const isTest = payment && findPaymentProvider(payment.provider)?.isTest;

  return (
    <OrderView
      order={order}
      trackingCode={payment?.trackingCode}
      message={
        <>
          {order.status === "paid" && (
            <p className="flex items-center gap-[10px] text-[16px]/[28px] font-bold text-stock-in">
              <CircleCheck
                aria-hidden
                strokeWidth={1.5}
                className="size-[28px] shrink-0"
              />
              پرداخت انجام شد و سفارش شما ثبت شد.
            </p>
          )}
          {isTest && (
            <TestNotice>
              این سفارش با پرداخت آزمایشی ثبت شده است: پولی جابه‌جا نشده و
              کالایی ارسال نمی‌شود.
            </TestNotice>
          )}
        </>
      }
      actions={
        <>
          <MainButton asChild>
            <Link href="/categories">ادامه خرید</Link>
          </MainButton>
          <MainButton asChild variant="outline" className="dark:bg-transparent">
            <Link href="/account">سفارش‌های من</Link>
          </MainButton>
        </>
      }
    />
  );
}

export default function OrderSuccessPage({
  params,
}: PageProps<"/checkout/success/[orderId]">) {
  return (
    <CheckoutPage title={TITLE}>
      <Content params={params} />
    </CheckoutPage>
  );
}
