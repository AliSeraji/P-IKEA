import Link from "next/link";
import { cn } from "@/lib/utils";
import { CategoryIcon } from "./category-icon";

type CategoryTileProps = {
  id: string;
  name: string;
  href: string;
  caption?: string;
  className?: string;
};

export function CategoryTile({
  id,
  name,
  href,
  caption,
  className,
}: CategoryTileProps) {
  return (
    <Link
      href={href}
      className={cn(
        "flex h-full flex-col items-center gap-2 rounded-[14px] bg-card px-1.5 py-3 text-center text-card-foreground ring-1 ring-foreground/5 transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:gap-3 md:px-3 md:py-5",
        className,
      )}
    >
      <CategoryIcon
        categoryId={id}
        className="size-[28px] shrink-0 md:size-[32px]"
      />
      <span className="flex flex-1 flex-col items-center justify-center gap-1">
        <span className="text-[12px] leading-[20px] font-bold text-balance md:text-[14px]">
          {name}
        </span>
        {caption && (
          <span className="text-[12px]/[16px] text-muted-foreground">
            {caption}
          </span>
        )}
      </span>
    </Link>
  );
}
