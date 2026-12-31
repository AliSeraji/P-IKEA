"use client";

import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";
import type { ProductFacets } from "@/lib/catalog/facets";
import {
  countFilters,
  DEFAULT_LIST_STATE,
  listHref,
  type ListState,
} from "@/lib/catalog/search-params";
import { formatNumber } from "@/lib/format";
import { priceLabel, visibleGroups } from "./filter-groups";
import { FilterMenus } from "./filter-menus";
import { FilterSheet } from "./filter-sheet";
import { SortMenu } from "./sort-menu";

type ListingToolbarProps = {
  pathname: string;
  search?: string;
  state: ListState;
  facets: ProductFacets;
  total: number;
};

/** The URL holds the choices. They show at once here; the products follow from the server. */
export function ListingToolbar({
  pathname,
  search,
  state,
  facets,
  total,
}: ListingToolbarProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [shown, setShown] = useOptimistic(state);

  function change(changes: Partial<ListState>) {
    const next = { ...shown, ...changes, page: 1 };
    startTransition(() => {
      setShown(next);
      router.push(listHref(pathname, next, search), { scroll: false });
    });
  }
  const clear = () => change({ ...DEFAULT_LIST_STATE, sort: shown.sort });

  const price = priceLabel(shown);
  const chips = [
    ...visibleGroups(facets, shown).flatMap(({ facet, options, chosen }) =>
      options
        .filter(({ value }) => chosen.includes(value))
        .map(({ value, label }) => ({
          key: `${facet}-${value}`,
          label,
          remove: () =>
            change({ [facet]: chosen.filter((item) => item !== value) }),
        })),
    ),
    ...(price
      ? [
          {
            key: "price",
            label: price,
            remove: () => change({ minPrice: null, maxPrice: null }),
          },
        ]
      : []),
    ...(shown.inStock
      ? [
          {
            key: "stock",
            label: "فقط کالاهای موجود",
            remove: () => change({ inStock: false }),
          },
        ]
      : []),
  ];
  const controls = { facets, state: shown, onChange: change };

  return (
    <div
      data-pending={isPending || undefined}
      className="flex flex-col gap-[12px]"
    >
      <div className="flex items-start gap-[8px]">
        <FilterSheet
          {...controls}
          total={total}
          onClear={clear}
          className="md:hidden"
        />
        <div className="hidden flex-1 flex-wrap gap-[8px] md:flex">
          <FilterMenus {...controls} />
        </div>
        <p
          aria-live="polite"
          className="order-last ms-auto text-[14px]/[44px] whitespace-nowrap text-muted-foreground md:order-none md:ms-0 md:px-[8px] md:leading-[40px]"
        >
          {formatNumber(total)} کالا
        </p>
        <SortMenu
          sort={shown.sort}
          isSearch={search !== undefined}
          onChange={(sort) => change({ sort })}
        />
      </div>

      {countFilters(shown) > 0 && (
        <ul
          aria-label="فیلترهای انتخاب‌شده"
          className="flex flex-wrap items-center gap-[8px]"
        >
          {chips.map(({ key, label, remove }) => (
            <li key={key}>
              <button
                type="button"
                aria-label={`حذف فیلتر ${label}`}
                onClick={remove}
                className="inline-flex h-[36px] items-center gap-[8px] rounded-full bg-accent ps-[14px] pe-[10px] text-[13px]/[20px] transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
              >
                {label}
                <X aria-hidden strokeWidth={1.5} className="size-[16px]" />
              </button>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={clear}
              className="h-[36px] rounded-[4px] px-[8px] text-[13px]/[20px] underline underline-offset-[6px] outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              پاک کردن همه
            </button>
          </li>
        </ul>
      )}
    </div>
  );
}
