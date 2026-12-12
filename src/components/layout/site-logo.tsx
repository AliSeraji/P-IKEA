import Link from "next/link";
import { SITE_CONFIG } from "@/lib/config";
import { cn } from "@/lib/utils";

export function SiteLogo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label={`${SITE_CONFIG.name} — صفحه اصلی`}
      className={cn(
        "inline-flex shrink-0 items-center gap-2 rounded-md text-lg font-extrabold tracking-tight",
        className,
      )}
    >
      <span
        aria-hidden
        className="grid size-9 place-items-center rounded-lg bg-primary text-base text-primary-foreground"
      >
        {SITE_CONFIG.name.charAt(0)}
      </span>
      <span>{SITE_CONFIG.name}</span>
    </Link>
  );
}
