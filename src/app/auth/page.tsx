import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Loader } from "@/components/common/loader";
import { AuthFlow } from "@/features/auth/components/auth-flow";
import { getCurrentUser } from "@/lib/auth/dal";
import { safeRedirectPath } from "@/lib/auth/redirect";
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

export default function AuthPage({ searchParams }: PageProps<"/auth">) {
  return (
    <section className="mx-auto w-full max-w-md px-4 py-10 md:py-16">
      <div className="rounded-2xl border border-border bg-card p-6 shadow-lg sm:p-8">
        <Suspense fallback={<Loader variant="section" />}>
          <AuthGate searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  );
}
