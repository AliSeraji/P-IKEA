import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { HorizontalScroller, type ScrollerItem } from "./horizontal-scroller";

export type HorizontalListProps<T> = {
  items: T[];
  getKey: (item: T) => string;
  renderItem: (item: T, index: number) => ReactNode;
  title?: string;
  titleAs?: "h2" | "h3";
  seeAllHref?: string;
  seeAllLabel?: string;
  /** Tailwind width classes for each item, e.g. "w-44 md:w-56". */
  itemWidth?: string;
  ariaLabel?: string;
  loading?: boolean;
  skeletonCount?: number;
  renderSkeleton?: () => ReactNode;
  emptyState?: ReactNode;
  /** Rows longer than this are virtualized. */
  virtualizeThreshold?: number;
  /** Approximate item width in px, used to size virtualized rows before measuring. */
  estimatedItemWidth?: number;
  className?: string;
};

export function HorizontalList<T>({
  items,
  getKey,
  renderItem,
  title,
  titleAs: Title = "h2",
  seeAllHref,
  seeAllLabel = "مشاهده همه",
  itemWidth = "w-44 md:w-56",
  ariaLabel,
  loading = false,
  skeletonCount = 6,
  renderSkeleton,
  emptyState,
  virtualizeThreshold = 30,
  estimatedItemWidth = 224,
  className,
}: HorizontalListProps<T>) {
  const label = ariaLabel ?? title ?? "فهرست";
  const isEmpty = !loading && items.length === 0;

  const scrollerItems: ScrollerItem[] = loading
    ? Array.from({ length: skeletonCount }, (_, index) => ({
        key: `skeleton-${index}`,
        node: renderSkeleton?.() ?? (
          <Skeleton className="aspect-[3/4] w-full rounded-xl" />
        ),
      }))
    : items.map((item, index) => ({
        key: getKey(item),
        node: renderItem(item, index),
      }));

  return (
    <section
      aria-label={label}
      aria-busy={loading || undefined}
      className={cn("w-full", className)}
    >
      <HorizontalScroller
        items={scrollerItems}
        ariaLabel={label}
        itemClassName={itemWidth}
        virtualize={!loading && items.length > virtualizeThreshold}
        estimatedItemWidth={estimatedItemWidth}
        showControls={!isEmpty}
        emptyContent={
          isEmpty
            ? (emptyState ?? (
                <p className="rounded-xl bg-card px-4 py-8 text-center text-sm text-muted-foreground">
                  موردی برای نمایش وجود ندارد.
                </p>
              ))
            : null
        }
        header={
          title || seeAllHref ? (
            <div className="flex min-w-0 flex-1 items-center gap-3">
              {title && (
                <Title className="truncate text-lg font-bold md:text-xl">
                  {title}
                </Title>
              )}
              {seeAllHref && (
                <Link
                  href={seeAllHref}
                  className="ms-auto inline-flex min-h-11 shrink-0 items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground md:ms-0"
                >
                  {seeAllLabel}
                  <ChevronRight
                    aria-hidden
                    className="size-4 rtl:-scale-x-100"
                  />
                </Link>
              )}
            </div>
          ) : null
        }
      />
    </section>
  );
}
