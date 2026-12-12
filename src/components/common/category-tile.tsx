import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

type CategoryTileProps = {
  name: string;
  href: string;
  caption?: string;
  className?: string;
};

export function CategoryTile({
  name,
  href,
  caption,
  className,
}: CategoryTileProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex h-28 flex-col justify-between rounded-xl bg-card p-4 text-card-foreground ring-1 ring-foreground/5 transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        className,
      )}
    >
      <span className="line-clamp-2 font-bold">{name}</span>
      <span className="flex items-center gap-1 text-xs text-muted-foreground">
        {caption ?? "مشاهده محصولات"}
        <ChevronRight
          aria-hidden
          className="size-3.5 transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
        />
      </span>
    </Link>
  );
}
