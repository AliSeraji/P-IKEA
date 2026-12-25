import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Loader } from "@/components/common/loader";
import { LightPage } from "@/components/layout/light-page";
import { Button } from "@/components/ui/button";
import { AuthFlow } from "@/features/auth/components/auth-flow";
import { getCurrentUser } from "@/lib/auth/dal";
import { safeRedirectPath } from "@/lib/auth/redirect";
import { env } from "@/lib/env";
import { buildMetadata, titles } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: titles.page("ورود یا ثبت‌نام"),
  description: "ورود و ثبت‌نام با شماره موبایل و کد تأیید پیامکی.",
  path: "/auth",
  noindex: true,
});

async function AuthGate({
  searchParams,
}: {
  searchParams: PageProps<"/auth">["searchParams"];
}) {
  const { redirect: target } = await searchParams;
  const redirectTo = safeRedirectPath(
    Array.isArray(target) ? target[0] : target,
  );
  if (await getCurrentUser()) redirect(redirectTo);
  return <AuthFlow redirectTo={redirectTo} />;
}

function AuthDisabledNotice() {
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <h1 className="text-[20px]/[28px] font-bold">ورود موقتاً غیرفعال است</h1>
      <p className="leading-[28px] text-muted-foreground">
        فعلاً می‌توانید بدون حساب کاربری محصولات را ببینید و به سبد خرید اضافه
        کنید.
      </p>
      <Button asChild size="lg" className="h-[44px]">
        <Link href="/categories">مشاهده محصولات</Link>
      </Button>
    </div>
  );
}

export default function AuthPage({ searchParams }: PageProps<"/auth">) {
  return (
    <LightPage>
      <section className="mx-auto w-full max-w-[448px] px-4 py-10 md:py-16">
        <div className="rounded-[18px] border border-border bg-card p-6 shadow-lg sm:p-8">
          {env.AUTH_ENABLED ? (
            <Suspense fallback={<Loader variant="section" />}>
              <AuthGate searchParams={searchParams} />
            </Suspense>
          ) : (
            <AuthDisabledNotice />
          )}
        </div>
      </section>
    </LightPage>
  );
}
