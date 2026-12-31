import type { LucideIcon } from "lucide-react";

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  text: string;
};

/** What a page of the visitor's own things says while there are none. */
export function EmptyState({ icon: Icon, title, text }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-[12px] py-[40px] text-center md:py-[56px]">
      <Icon
        aria-hidden
        strokeWidth={1.25}
        className="size-[48px] text-muted-foreground"
      />
      <p className="text-[18px]/[28px] font-bold">{title}</p>
      <p className="max-w-[400px] text-[14px]/[26px] text-muted-foreground">
        {text}
      </p>
    </div>
  );
}
