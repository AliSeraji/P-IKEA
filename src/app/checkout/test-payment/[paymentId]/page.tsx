import { notFound, redirect } from "next/navigation";
import { CheckoutPage } from "@/features/checkout/components/checkout-page";
import { MainButton } from "@/features/checkout/components/main-button";
import { SUMMARY_BOX } from "@/features/checkout/components/order-summary";
import { TestNotice } from "@/components/common/test-notice";
import { requireUser } from "@/lib/auth/dal";
import { orderPath } from "@/lib/checkout/order-status";
import { paymentCallbackPath, testPaymentPath } from "@/lib/checkout/paths";
import { formatToman, toPersianDigits } from "@/lib/format";
import { buildMetadata, titles } from "@/lib/seo/metadata";

const TITLE = "درگاه پرداخت آزمایشی";

export const metadata = buildMetadata({
  title: titles.page(TITLE),
  description: "شبیه‌ساز درگاه پرداخت برای آزمایش فروشگاه.",
  path: "/checkout/test-payment",
  noindex: true,
});

async function Content({
  params,
}: Pick<PageProps<"/checkout/test-payment/[paymentId]">, "params">) {
  const { paymentId } = await params;
  const user = await requireUser(testPaymentPath(paymentId));
  const [
    { orderRepository },
    { mockPaymentProvider, testPaymentResult },
    { io },
  ] = await Promise.all([
    import("@/lib/repositories/shop"),
    import("@/lib/checkout/payment/mock-provider"),
    import("next/cache"),
  ]);
  const payment = await orderRepository.findPayment(paymentId);
  const order =
    payment && (await orderRepository.find(user.id, payment.orderId));
  if (!order || payment.provider !== mockPaymentProvider.name) notFound();
  if (payment.status !== "started" || !payment.reference)
    redirect(orderPath(order));

  // The links below are signed with an end time.
  await io();
  const resultHref = (isPaid: boolean) =>
    `${paymentCallbackPath(paymentId)}?${testPaymentResult(payment.reference!, isPaid)}`;

  return (
    <div
      className={`${SUMMARY_BOX} flex w-full max-w-[440px] flex-col gap-[20px]`}
    >
      <TestNotice>
        این صفحه جای درگاه بانکی را گرفته است. پولی جابه‌جا نمی‌شود و نباید
        اطلاعات کارت وارد کنید.
      </TestNotice>
      <dl className="flex flex-col gap-[12px] text-[14px]/[24px]">
        <div className="flex justify-between gap-[16px]">
          <dt className="text-muted-foreground">شماره سفارش</dt>
          <dd>{toPersianDigits(order.number)}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-[16px]">
          <dt className="text-muted-foreground">مبلغ</dt>
          <dd className="font-price text-[20px]/[32px] font-medium">
            {formatToman(payment.amount)}
          </dd>
        </div>
      </dl>
      {/* Plain links, because a real gateway also comes back with a full page load. */}
      <div className="flex flex-col gap-[12px]">
        <MainButton asChild>
          <a href={resultHref(true)}>پرداخت موفق</a>
        </MainButton>
        <MainButton asChild variant="outline" className="dark:bg-transparent">
          <a href={resultHref(false)}>پرداخت ناموفق</a>
        </MainButton>
      </div>
    </div>
  );
}

export default function TestPaymentPage({
  params,
}: PageProps<"/checkout/test-payment/[paymentId]">) {
  return (
    <CheckoutPage title={TITLE}>
      <Content params={params} />
    </CheckoutPage>
  );
}
