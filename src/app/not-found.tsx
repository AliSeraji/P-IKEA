import type { Metadata } from "next";
import Link from "next/link";
import { LightPage } from "@/components/layout/light-page";
import { Button } from "@/components/ui/button";
import { titles } from "@/lib/seo/metadata";

export const metadata: Metadata = {
  title: { absolute: titles.page("صفحه پیدا نشد") },
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <LightPage>
      <section className="mx-auto flex max-w-[576px] flex-col items-center gap-5 px-4 py-24 text-center">
        <p className="text-[60px]/[60px] font-extrabold text-muted-foreground">
          ۴۰۴
        </p>
        <h1 className="text-[24px]/[32px] font-bold">
          صفحه‌ای که دنبالش بودید پیدا نشد
        </h1>
        <p className="leading-[28px] text-muted-foreground">
          ممکن است آدرس اشتباه باشد یا این صفحه جابه‌جا شده باشد.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild size="lg">
            <Link href="/">صفحه اصلی</Link>
          </Button>
          <Button asChild variant="secondary" size="lg">
            <Link href="/categories">دسته‌بندی‌ها</Link>
          </Button>
        </div>
      </section>
    </LightPage>
  );
}
