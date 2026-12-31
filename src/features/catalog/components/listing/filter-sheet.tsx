"use client";

import { SlidersHorizontal, X } from "lucide-react";
import { useState } from "react";
import { Disclosure } from "@/components/common/disclosure";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useCloseOnHide } from "@/hooks/use-close-on-hide";
import { countFilters } from "@/lib/catalog/search-params";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { priceLabel, visibleGroups } from "./filter-groups";
import { FilterOptions } from "./filter-options";
import { PILL, PILL_CHOSEN } from "./pill";
import { PriceFilter } from "./price-filter";
import type { FilterControlsProps } from "./types";

type FilterSheetProps = FilterControlsProps & {
  total: number;
  onClear: () => void;
  className?: string;
};

/** On phones: all groups in one sheet from the bottom. The button at its end shows how many are left. */
export function FilterSheet({
  facets,
  state,
  onChange,
  total,
  onClear,
  className,
}: FilterSheetProps) {
  const [isOpen, setIsOpen] = useState(false);
  useCloseOnHide(setIsOpen);
  const count = countFilters(state);

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger className={cn(PILL, count > 0 && PILL_CHOSEN, className)}>
        <SlidersHorizontal
          aria-hidden
          strokeWidth={1.5}
          className="size-[18px]"
        />
        فیلترها
        {count > 0 && <span>{formatNumber(count)}</span>}
      </SheetTrigger>
      <SheetContent
        data-header-tone
        side="bottom"
        showCloseButton={false}
        className="max-h-[85dvh] gap-0 rounded-t-[16px]"
      >
        <div className="flex items-center gap-[8px] border-b py-[8px] ps-[16px] pe-[8px]">
          <SheetTitle className="flex-1 font-bold">فیلترها</SheetTitle>
          <SheetDescription className="sr-only">
            محصولات را محدود کنید. هر انتخاب همان لحظه اعمال می‌شود.
          </SheetDescription>
          {count > 0 && (
            <Button variant="ghost" onClick={onClear} className="h-[44px]">
              پاک کردن همه
            </Button>
          )}
          <SheetClose asChild>
            <Button variant="ghost" aria-label="بستن" className="size-[44px]">
              <X aria-hidden className="size-[20px]" />
            </Button>
          </SheetClose>
        </div>

        <div className="relative flex-1 overflow-y-auto overscroll-contain px-[16px]">
          <label className="relative flex min-h-[56px] cursor-pointer items-center justify-between gap-4 border-b border-divider text-[16px]/[24px] font-medium">
            فقط کالاهای موجود
            <input
              type="checkbox"
              role="switch"
              checked={state.inStock}
              disabled={facets.inStock === 0 && !state.inStock}
              onChange={() => onChange({ inStock: !state.inStock })}
              className="peer sr-only"
            />
            <span
              aria-hidden
              className="relative h-[26px] w-[46px] rounded-full bg-muted-foreground/50 transition-colors peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-disabled:opacity-40 after:absolute after:inset-s-[3px] after:top-[3px] after:size-[20px] after:rounded-full after:bg-popover after:transition-[translate] peer-checked:after:translate-x-[20px] motion-reduce:after:transition-none rtl:peer-checked:after:-translate-x-[20px]"
            />
          </label>
          {facets.price && (
            <Disclosure
              title={priceLabel(state) ?? "قیمت"}
              defaultOpen={priceLabel(state) !== null}
            >
              {/* Room for the focus rings, which the drawer would cut off. */}
              <div className="px-[4px] pt-[4px]">
                <PriceFilter
                  limits={facets.price}
                  chosen={{ min: state.minPrice, max: state.maxPrice }}
                  onApply={({ min, max }) =>
                    onChange({ minPrice: min, maxPrice: max })
                  }
                />
              </div>
            </Disclosure>
          )}
          {visibleGroups(facets, state).map(
            ({ facet, title, options, chosen }) => (
              <Disclosure
                key={facet}
                title={
                  chosen.length > 0
                    ? `${title}: ${formatNumber(chosen.length)}`
                    : title
                }
                defaultOpen={chosen.length > 0}
              >
                <FilterOptions
                  title={title}
                  options={options}
                  chosen={chosen}
                  onChange={(values) => onChange({ [facet]: values })}
                />
              </Disclosure>
            ),
          )}
        </div>

        <div className="border-t p-[16px] pb-[calc(16px+env(safe-area-inset-bottom))]">
          <SheetClose asChild>
            <Button className="h-[48px] w-full text-[16px]">
              نمایش {formatNumber(total)} کالا
            </Button>
          </SheetClose>
        </div>
      </SheetContent>
    </Sheet>
  );
}
