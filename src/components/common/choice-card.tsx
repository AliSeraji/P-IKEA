import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type ChoiceCardProps = Omit<ComponentProps<"input">, "type" | "className"> & {
  children: ReactNode;
  className?: string;
};

/** One of several choices, as a card with a radio button. */
export function ChoiceCard({ children, className, ...input }: ChoiceCardProps) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-start gap-[12px] rounded-[4px] border border-divider p-[16px] transition-colors hover:border-foreground/50 has-checked:border-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring",
        className,
      )}
    >
      <input
        type="radio"
        className="mt-[4px] size-[18px] shrink-0 cursor-pointer accent-foreground outline-none"
        {...input}
      />
      <span className="min-w-0 flex-1">{children}</span>
    </label>
  );
}
