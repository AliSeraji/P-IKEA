import Link from "next/link";
import { type ReactNode, Suspense } from "react";
import { Loader } from "@/components/common/loader";
import { LightPage } from "@/components/layout/light-page";
import { cn } from "@/lib/utils";
import { ADMIN_LABEL, ADMIN_SECTIONS } from "../admin";

type AdminPageProps = {
  /** The address of this section. */
  path: (typeof ADMIN_SECTIONS)[number]["href"];
  title: string;
  intro: string;
  /** Must check `requireAdmin` itself. */
  children: ReactNode;
};

/** The frame of every admin page: the sections on the side, the content beside it. */
export function AdminPage({ path, title, intro, children }: AdminPageProps) {
  return (
    <LightPage>
      <div className="mx-auto grid max-w-[1280px] gap-[24px] px-4 pt-5 pb-12 md:px-6 md:pt-8 md:pb-20 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-[48px]">
        <nav aria-label={ADMIN_LABEL} className="lg:border-e lg:border-divider">
          <p className="text-[13px]/[24px] text-muted-foreground">
            {ADMIN_LABEL}
          </p>
          <ul className="mt-[8px] flex flex-wrap gap-[4px] lg:flex-col lg:pe-[16px]">
            {ADMIN_SECTIONS.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={href === path ? "page" : undefined}
                  className={cn(
                    "flex min-h-[44px] items-center rounded-[4px] px-[12px] text-[14px]/[20px] transition-colors outline-none hover:bg-swatch focus-visible:ring-2 focus-visible:ring-ring",
                    href === path && "bg-swatch font-bold",
                  )}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0">
          <h1 className="text-[20px]/[28px] font-extrabold md:text-[26px]/[36px]">
            {title}
          </h1>
          <p className="mt-[8px] mb-[24px] max-w-[640px] text-[14px]/[26px] text-muted-foreground">
            {intro}
          </p>
          <Suspense fallback={<Loader variant="section" />}>
            {children}
          </Suspense>
        </div>
      </div>
    </LightPage>
  );
}
