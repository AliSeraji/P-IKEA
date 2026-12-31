"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { CategoryIcon } from "@/components/common/category-icon";
import {
  SWATCH,
  SwatchPhoto,
} from "@/features/catalog/components/photo-swatch";
import { formatNumber, formatToman } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { SearchOption } from "../suggestions";

type SuggestionListProps = {
  id: string;
  options: SearchOption[];
  activeKey: string | null;
  onNavigate: () => void;
};

function OptionContent({ option }: { option: SearchOption }): ReactNode {
  switch (option.kind) {
    case "category":
      return (
        <>
          <span className="grid size-[48px] shrink-0 place-items-center">
            <CategoryIcon
              categoryId={option.category.id}
              className="size-[24px]"
            />
          </span>
          <span className="flex-1">
            {option.category.name}
            <span className="block text-[13px]/[20px] text-muted-foreground">
              دسته‌بندی
            </span>
          </span>
        </>
      );
    case "product": {
      const { name, price, image, isSoldOut } = option.product;
      return (
        <>
          <span className={cn(SWATCH, "w-[48px] shrink-0 bg-white")}>
            {image && <SwatchPhoto image={image} />}
          </span>
          <span className="min-w-0 flex-1">
            <span className="line-clamp-2">{name}</span>
            <span className="block text-[13px]/[20px] text-muted-foreground">
              {isSoldOut ? "ناموجود" : formatToman(price)}
            </span>
          </span>
        </>
      );
    }
    case "all":
      return (
        <>
          <span className="flex-1 font-medium">
            مشاهده همه نتایج ({formatNumber(option.total)})
          </span>
          <ChevronRight
            aria-hidden
            strokeWidth={1.5}
            className="size-[20px] rtl:-scale-x-100"
          />
        </>
      );
  }
}

/** The input keeps the focus; the arrow keys move `activeKey`. */
export function SuggestionList({
  id,
  options,
  activeKey,
  onNavigate,
}: SuggestionListProps) {
  return (
    <div
      id={id}
      role="listbox"
      aria-label="پیشنهادها"
      onMouseDown={(event) => event.preventDefault()}
      className="flex flex-col"
    >
      {options.map((option) => (
        <Link
          key={option.key}
          id={`${id}-${option.key}`}
          role="option"
          aria-selected={option.key === activeKey}
          tabIndex={-1}
          href={option.href}
          onNavigate={onNavigate}
          className={cn(
            "flex min-h-[48px] items-center gap-[12px] rounded-[8px] p-[8px] text-[14px]/[22px] transition-colors hover:bg-muted/50 aria-selected:bg-accent",
            option.kind === "all" && "px-[12px]",
          )}
        >
          <OptionContent option={option} />
        </Link>
      ))}
    </div>
  );
}
