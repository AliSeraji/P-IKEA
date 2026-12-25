import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { HorizontalScroller, type ScrollerItem } from "./horizontal-scroller";

export type HorizontalListProps<T> = {
  items: T[];
  getKey: (item: T) => string;
  renderItem: (item: T, index: number) => ReactNode;
  title?: ReactNode;
  titleAs?: "h2" | "h3";
  seeAllHref?: string;
  seeAllLabel?: string;
  /** Tailwind width classes for each item, e.g. "w-[176px] md:w-[224px]". */
  itemWidth?: string;
  /** Required when `title` is not plain text. */
  ariaLabel?: string;
  loading?: boolean;
  skeletonCount?: number;
  renderSkeleton?: () => ReactNode;
  emptyState?: ReactNode;
  /** Rows longer than this are virtualized. */
  virtualizeThreshold?: number;
  /** Approximate item width in px, used to size virtualized rows before measuring. */
  estimatedItemWidth?: number;
  /**
   * Spacing is set with CSS variables, e.g. "[--row-gap:1rem]": `--row-gap` between items
   * (virtualized rows always use 12px), `--row-inset` at both ends, `--row-title-inset` extra
   * for the title line, `--row-header-gap` below it.
   */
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
  itemWidth = "w-[176px] md:w-[224px]",
  ariaLabel,
  loading = false,
  skeletonCount = 6,
  renderSkeleton,
  emptyState,
  virtualizeThreshold = 30,
  estimatedItemWidth = 224,
  className,
}: HorizontalListProps<T>) {
  const label =
    ariaLabel ?? (typeof title === "string" ? title : undefined) ?? "فهرست";
  const isEmpty = !loading && items.length === 0;

  const scrollerItems: ScrollerItem[] = loading
    ? Array.from({ length: skeletonCount }, (_, index) => ({
        key: `skeleton-${index}`,
        node: renderSkeleton?.() ?? (
          <Skeleton className="aspect-3/4 w-full rounded-[14px]" />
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
      className={cn(
        "@container w-full [--row-gap:0.75rem] [--row-header-gap:0.75rem] [--row-inset:1rem] [--row-title-inset:0px]",
        className,
      )}
    >
      <HorizontalScroller
        items={scrollerItems}
        ariaLabel={label}
        itemClassName={itemWidth}
        virtualize={!loading && items.length > virtualizeThreshold}
        estimatedItemWidth={estimatedItemWidth}
        emptyContent={
          isEmpty
            ? (emptyState ?? (
                <p className="rounded-[14px] bg-card px-4 py-8 text-center text-[14px]/[20px] text-muted-foreground">
                  موردی برای نمایش وجود ندارد.
                </p>
              ))
            : null
        }
        title={
          title && (
            <Title className="min-w-0 truncate text-[16px]/[24px]">
              {title}
            </Title>
          )
        }
        action={
          seeAllHref && (
            <Link
              href={seeAllHref}
              className="inline-flex min-h-[44px] items-center gap-5 rounded-[8px] text-[16px]/[24px] text-muted-foreground transition-colors hover:text-foreground"
            >
              {seeAllLabel}
              <Image
                src="/brand/arrow.svg"
                alt=""
                width={22}
                height={17}
                className="ltr:-scale-x-100"
              />
            </Link>
          )
        }
      />
    </section>
  );
}
