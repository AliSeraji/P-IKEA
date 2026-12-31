"use client";

import { ArrowDownWideNarrow } from "lucide-react";
import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCloseOnHide } from "@/hooks/use-close-on-hide";
import { PRODUCT_SORTS, type ProductSort } from "@/lib/catalog/facets";
import { PILL } from "./pill";

const LABELS: Record<ProductSort, string> = {
  default: "پیش‌فرض",
  newest: "جدیدترین",
  "price-asc": "ارزان‌ترین",
  "price-desc": "گران‌ترین",
};

type SortMenuProps = {
  sort: ProductSort;
  isSearch: boolean;
  onChange: (sort: ProductSort) => void;
};

export function SortMenu({ sort, isSearch, onChange }: SortMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  useCloseOnHide(setIsOpen);
  const labelOf = (value: ProductSort) =>
    value === "default" && isSearch ? "مرتبط‌ترین" : LABELS[value];

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger className={PILL}>
        <ArrowDownWideNarrow
          aria-hidden
          strokeWidth={1.5}
          className="size-[18px]"
        />
        <span className="sr-only">مرتب‌سازی: </span>
        {labelOf(sort)}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        data-header-tone
        align="end"
        sideOffset={8}
        className="w-[200px]"
      >
        <DropdownMenuRadioGroup
          value={sort}
          onValueChange={(value) => {
            const next = PRODUCT_SORTS.find((option) => option === value);
            if (next && next !== sort) onChange(next);
          }}
        >
          {PRODUCT_SORTS.map((option) => (
            <DropdownMenuRadioItem
              key={option}
              value={option}
              className="min-h-[44px] cursor-pointer px-[12px] md:min-h-[40px]"
            >
              {labelOf(option)}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
