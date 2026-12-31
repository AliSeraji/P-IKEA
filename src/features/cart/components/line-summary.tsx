import type { ReactNode } from "react";
import { formatNumber } from "@/lib/format";
import type { ImageAsset } from "@/types/catalog";
import { CartPhoto } from "./cart-photo";

type LineSummaryProps = {
  image: ImageAsset | null;
  name: string;
  label: string | null;
  quantity: number;
  /** At the end of the last line: the price, or why there is none. */
  end: ReactNode;
};

/** A product with its number and price in little space. */
export function LineSummary({
  image,
  name,
  label,
  quantity,
  end,
}: LineSummaryProps) {
  return (
    <span className="grid grid-cols-[56px_minmax(0,1fr)] items-center gap-[12px]">
      <CartPhoto image={image} sizes="56px" />
      <span className="min-w-0 text-[14px]/[20px]">
        <span className="block truncate font-bold">{name}</span>
        {label && (
          <span className="block truncate text-[13px]/[20px] text-muted-foreground">
            {label}
          </span>
        )}
        <span className="flex justify-between gap-[8px] text-[13px]/[20px]">
          <span className="text-muted-foreground">
            {formatNumber(quantity)} عدد
          </span>
          {end}
        </span>
      </span>
    </span>
  );
}
