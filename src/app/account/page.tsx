import Link from "next/link";
import { Suspense } from "react";
import { Loader } from "@/components/common/loader";
import { OrderStatusBadge } from "@/components/common/order-status-badge";
import { LightPage } from "@/components/layout/light-page";
import { Button } from "@/components/ui/button";
import { ADMIN_LABEL, ADMIN_PATH } from "@/features/admin/admin";
import { LogoutButton } from "@/features/auth/components/logout-button";
import {
  FAVORITES_LABEL,
  FAVORITES_PATH,
} from "@/features/favorites/favorites";
import { requireUser } from "@/lib/auth/dal";
import { toNationalPhone } from "@/lib/auth/phone";
import { orderPath } from "@/lib/checkout/order-status";
import { formatDate, formatToman, toPersianDigits } from "@/lib/format";
import { buildMetadata, titles } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: titles.page("حساب کاربری"),
  description: "مدیریت حساب کاربری، سفارش‌ها و اطلاعات شخصی.",
  path: "/account",
  noindex: true,
});

const LATEST_ORDERS = 3;

async function LatestOrders({ userId }: { userId: string }) {
  const { orderRepository } = await import("@/lib/repositories/shop");
  const orders = await orderRepository.list(userId, LATEST_ORDERS);

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-[18px]/[28px] font-bold">آخرین سفارش‌ها</h2>
      {orders.length === 0 ? (
        <p className="text-[14px]/[24px] text-muted-foreground">
          هنوز سفارشی ثبت نکرده‌اید.
        </p>
      ) : (
        <ul className="divide-y divide-divider border-y border-divider">
          {orders.map((order) => (
            <li key={order.id}>
              <Link
                href={orderPath(order)}
                className="flex flex-wrap items-center justify-between gap-x-[16px] gap-y-[4px] py-[14px] text-[14px]/[24px] transition-colors outline-none hover:bg-swatch focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="font-bold">
                  سفارش {toPersianDigits(order.number)}
                </span>
                <span className="text-muted-foreground">
                  {formatDate(order.createdAt)}
                </span>
                <span className="font-price">{formatToman(order.total)}</span>
                <OrderStatusBadge status={order.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

async function AccountOverview() {
  const user = await requireUser("/account");
  const phone = toPersianDigits(toNationalPhone(user.phone));
  const name = [user.firstName, user.lastName].filter(Boolean).join(" ");

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-[24px]/[32px] font-bold">
          {name ? `سلام، ${name}` : "حساب کاربری"}
        </h1>
        <p className="text-[14px]/[20px] text-muted-foreground">
          خوش آمدید! از اینجا حساب خود را مدیریت کنید.
        </p>
      </header>

      <dl className="grid gap-4 rounded-[14px] border border-border bg-card p-5 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <dt className="text-[14px]/[20px] text-muted-foreground">
            شماره موبایل
          </dt>
          <dd className="font-medium">
            <span dir="ltr">{phone}</span>
          </dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="text-[14px]/[20px] text-muted-foreground">نام</dt>
          <dd className="font-medium">{name || "ثبت نشده"}</dd>
        </div>
        {user.role === "admin" ? (
          <div className="flex flex-col gap-1">
            <dt className="text-[14px]/[20px] text-muted-foreground">نقش</dt>
            <dd className="font-medium">مدیر فروشگاه</dd>
          </div>
        ) : null}
      </dl>

      <LatestOrders userId={user.id} />

      <p className="text-[14px]/[20px] text-muted-foreground">
        فهرست کامل سفارش‌ها، آدرس‌ها و تغییر رمز در مراحل بعدی به این بخش اضافه
        می‌شوند.
      </p>

      <div className="flex flex-wrap gap-[12px]">
        <Button asChild variant="secondary" size="lg">
          <Link href={FAVORITES_PATH}>{FAVORITES_LABEL}</Link>
        </Button>
        {user.role === "admin" && (
          <Button asChild variant="secondary" size="lg">
            <Link href={ADMIN_PATH}>{ADMIN_LABEL}</Link>
          </Button>
        )}
        <LogoutButton />
      </div>
    </div>
  );
}

export default function AccountPage() {
  return (
    <LightPage>
      <section className="mx-auto w-full max-w-[768px] px-4 py-10">
        <Suspense fallback={<Loader variant="section" />}>
          <AccountOverview />
        </Suspense>
      </section>
    </LightPage>
  );
}
