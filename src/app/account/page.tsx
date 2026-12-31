import Link from "next/link";
import { Suspense } from "react";
import { Loader } from "@/components/common/loader";
import { LightPage } from "@/components/layout/light-page";
import { Button } from "@/components/ui/button";
import { LogoutButton } from "@/features/auth/components/logout-button";
import {
  FAVORITES_LABEL,
  FAVORITES_PATH,
} from "@/features/favorites/favorites";
import { requireUser } from "@/lib/auth/dal";
import { toNationalPhone } from "@/lib/auth/phone";
import { toPersianDigits } from "@/lib/format";
import { buildMetadata, titles } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: titles.page("حساب کاربری"),
  description: "مدیریت حساب کاربری، سفارش‌ها و اطلاعات شخصی.",
  path: "/account",
  noindex: true,
});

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

      <p className="text-[14px]/[20px] text-muted-foreground">
        سفارش‌ها، آدرس‌ها و تغییر رمز در مراحل بعدی به این بخش اضافه می‌شوند.
      </p>

      <div className="flex flex-wrap gap-[12px]">
        <Button asChild variant="secondary" size="lg">
          <Link href={FAVORITES_PATH}>{FAVORITES_LABEL}</Link>
        </Button>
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
