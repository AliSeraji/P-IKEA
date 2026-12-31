import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

type PaginationProps = {
  page: number;
  pageCount: number;
  hrefFor: (page: number) => string;
};

const ITEM =
  "grid size-[44px] place-items-center rounded-full text-[15px]/[24px] outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring";

/** The first and last page, and the ones around the current page. A gap is null. */
function visiblePages(page: number, pageCount: number): (number | null)[] {
  const pages = [...new Set([1, page - 1, page, page + 1, pageCount])].filter(
    (value) => value >= 1 && value <= pageCount,
  );
  return pages.flatMap((value, index) =>
    index > 0 && value - pages[index - 1] > 1 ? [null, value] : [value],
  );
}

export function Pagination({ page, pageCount, hrefFor }: PaginationProps) {
  if (pageCount <= 1) return null;

  const step = (target: number, label: string, isBack: boolean) =>
    target >= 1 && target <= pageCount ? (
      <Link
        href={hrefFor(target)}
        aria-label={label}
        rel={isBack ? "prev" : "next"}
        className={ITEM}
      >
        <ChevronRight
          aria-hidden
          strokeWidth={1.5}
          className={cn(
            "size-[20px]",
            isBack ? "ltr:-scale-x-100" : "rtl:-scale-x-100",
          )}
        />
      </Link>
    ) : (
      <span aria-hidden className="size-[44px]" />
    );

  return (
    <nav aria-label="صفحه‌ها" className="flex items-center justify-center">
      {step(page - 1, "صفحه قبل", true)}
      <ol className="flex items-center">
        {visiblePages(page, pageCount).map((value, index) =>
          value === null ? (
            <li
              key={`gap-${index}`}
              aria-hidden
              className="w-[24px] text-center text-muted-foreground"
            >
              …
            </li>
          ) : (
            <li key={value}>
              <Link
                href={hrefFor(value)}
                aria-label={`صفحه ${formatNumber(value)}`}
                aria-current={value === page ? "page" : undefined}
                className={cn(
                  ITEM,
                  value === page &&
                    "bg-primary text-primary-foreground hover:bg-primary",
                )}
              >
                {formatNumber(value)}
              </Link>
            </li>
          ),
        )}
      </ol>
      {step(page + 1, "صفحه بعد", false)}
    </nav>
  );
}
