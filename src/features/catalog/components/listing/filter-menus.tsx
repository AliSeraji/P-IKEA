"use client";

import { ChevronDown } from "lucide-react";
import { type ReactNode, useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useCloseOnHide } from "@/hooks/use-close-on-hide";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { priceLabel, visibleGroups } from "./filter-groups";
import { FilterOptions } from "./filter-options";
import { PILL, PILL_CHOSEN } from "./pill";
import { PriceFilter } from "./price-filter";
import type { FilterControlsProps } from "./types";

function FilterMenu({
  title,
  count,
  children,
}: {
  title: string;
  count: number;
  children: ReactNode | ((close: () => void) => ReactNode);
}) {
  const [isOpen, setIsOpen] = useState(false);
  useCloseOnHide(setIsOpen);

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger className={cn(PILL, count > 0 && PILL_CHOSEN)}>
        {title}
        {count > 0 && (
          <span>
            <span className="sr-only">، </span>
            {formatNumber(count)}
            <span className="sr-only"> مورد انتخاب شده</span>
          </span>
        )}
        <ChevronDown
          aria-hidden
          strokeWidth={1.5}
          className="size-[16px] transition-transform duration-200 group-aria-expanded/pill:rotate-180 motion-reduce:transition-none"
        />
      </PopoverTrigger>
      <PopoverContent
        data-header-tone
        align="start"
        sideOffset={8}
        className="relative max-h-[min(420px,var(--radix-popover-content-available-height))] w-[300px] gap-0 overflow-y-auto overscroll-contain p-[8px]"
      >
        {typeof children === "function"
          ? children(() => setIsOpen(false))
          : children}
      </PopoverContent>
    </Popover>
  );
}

/** From `md` up: one button per group, each with its own menu. Choices work right away. */
export function FilterMenus({ facets, state, onChange }: FilterControlsProps) {
  const priceLimits = facets.price;
  return (
    <>
      {visibleGroups(facets, state).map(({ facet, title, options, chosen }) => (
        <FilterMenu
          key={facet}
          title={title.replace(/ \(.*/, "")}
          count={chosen.length}
        >
          {title.includes("(") && (
            <p className="px-[8px] pt-[4px] pb-[8px] text-[13px]/[20px] text-muted-foreground">
              {title}
            </p>
          )}
          <FilterOptions
            title={title}
            options={options}
            chosen={chosen}
            onChange={(values) => onChange({ [facet]: values })}
          />
        </FilterMenu>
      ))}
      {priceLimits && (
        <FilterMenu title="قیمت" count={Number(priceLabel(state) !== null)}>
          {(close) => (
            <div className="p-[8px]">
              <PriceFilter
                limits={priceLimits}
                chosen={{ min: state.minPrice, max: state.maxPrice }}
                onApply={({ min, max }) => {
                  onChange({ minPrice: min, maxPrice: max });
                  close();
                }}
              />
            </div>
          )}
        </FilterMenu>
      )}
      <button
        type="button"
        aria-pressed={state.inStock}
        disabled={facets.inStock === 0 && !state.inStock}
        onClick={() => onChange({ inStock: !state.inStock })}
        className={cn(PILL, state.inStock && PILL_CHOSEN)}
      >
        فقط کالاهای موجود
      </button>
    </>
  );
}
