import type { ReactNode } from "react";

type SectionProps = {
  title: string;
  /** Beside the title, such as a link to change it. */
  action?: ReactNode;
  children: ReactNode;
};

export function Section({ title, action, children }: SectionProps) {
  return (
    <section className="border-t border-divider pt-[16px] pb-[24px] first:border-t-0 first:pt-0">
      <div className="mb-[12px] flex min-h-[44px] items-center justify-between gap-[16px]">
        <h2 className="text-[16px]/[28px] font-bold md:text-[18px]">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
