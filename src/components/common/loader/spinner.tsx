import { cn } from "@/lib/utils";

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "block size-full animate-spin rounded-full border-[max(2px,0.12em)] border-current/25 border-t-current motion-reduce:animate-none",
        className,
      )}
    />
  );
}
