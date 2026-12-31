"use client";

import { Check } from "lucide-react";
import type { FacetOption } from "@/lib/catalog/facets";
import { formatNumber } from "@/lib/format";

type FilterOptionsProps = {
  title: string;
  options: FacetOption[];
  chosen: string[];
  onChange: (chosen: string[]) => void;
};

/** Boxes to tick. A choice that would leave no products can't be ticked. */
export function FilterOptions({
  title,
  options,
  chosen,
  onChange,
}: FilterOptionsProps) {
  return (
    <ul aria-label={title} className="flex flex-col">
      {options.map(({ value, label, count, swatch }) => {
        const isChosen = chosen.includes(value);
        return (
          <li key={value}>
            <label className="relative flex min-h-[44px] cursor-pointer items-center gap-[12px] rounded-[8px] px-[8px] text-[14px]/[20px] transition-colors hover:bg-muted/50 has-focus-visible:ring-2 has-focus-visible:ring-ring has-disabled:cursor-not-allowed has-disabled:opacity-40 has-disabled:hover:bg-transparent">
              <input
                type="checkbox"
                checked={isChosen}
                disabled={count === 0 && !isChosen}
                onChange={() =>
                  onChange(
                    isChosen
                      ? chosen.filter((item) => item !== value)
                      : [...chosen, value],
                  )
                }
                className="peer sr-only"
              />
              <span className="grid size-[20px] shrink-0 place-items-center rounded-[4px] border border-muted-foreground text-transparent transition-colors peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground">
                <Check aria-hidden strokeWidth={2.5} className="size-[14px]" />
              </span>
              {swatch && (
                <span
                  aria-hidden
                  className="size-[20px] shrink-0 rounded-full ring-1 ring-foreground/25"
                  style={{ backgroundColor: swatch }}
                />
              )}
              <span className="flex-1">{label}</span>
              <span className="text-[13px] text-muted-foreground">
                <span className="sr-only">، </span>
                {formatNumber(count)}
                <span className="sr-only"> کالا</span>
              </span>
            </label>
          </li>
        );
      })}
    </ul>
  );
}
