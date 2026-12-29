import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Availability } from "@/types/catalog";

const LOOK: Record<Availability, { box: string; dot: string }> = {
  in_stock: {
    box: "from-stock-in-from to-stock-in-to text-stock-in",
    dot: "bg-stock-in-dot text-stock-in-dot",
  },
  low_stock: {
    box: "from-stock-low-from to-stock-low-to text-stock-low",
    dot: "bg-stock-low-dot text-stock-low-dot",
  },
  out_of_stock: {
    box: "from-muted to-muted text-muted-foreground",
    dot: "bg-muted-foreground text-transparent",
  },
};

type StockStatusProps = { availability: Availability; stock: number };

/** The strip under the add-to-cart button. */
export function StockStatus({ availability, stock }: StockStatusProps) {
  const look = LOOK[availability];
  const label = {
    in_stock: "موجود در فروشگاه",
    low_stock: `تنها ${formatNumber(stock)} عدد در فروشگاه مانده`,
    out_of_stock: "ناموجود",
  }[availability];

  return (
    <p
      className={cn(
        "flex h-[32px] items-center gap-[12px] bg-linear-to-l px-[12px] text-[14px]/[20px]",
        look.box,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "size-[6px] rounded-full shadow-[0_0_8px_3px_currentColor]",
          look.dot,
        )}
      />
      {label}
    </p>
  );
}
