import { FlaskConical } from "lucide-react";
import type { ReactNode } from "react";

/** Wherever something isn't real, so nobody thinks that they paid. For light pages. */
export function TestNotice({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-[10px] rounded-[4px] bg-linear-to-l from-stock-low-from to-stock-low-to p-[12px] text-[14px]/[24px] text-stock-low">
      <FlaskConical
        aria-hidden
        strokeWidth={1.5}
        className="mt-[2px] size-[20px] shrink-0"
      />
      <span>{children}</span>
    </p>
  );
}
