"use client";

import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store";
import { selectCartCount, selectWishlist } from "@/store/selectors";

export function useCartCount(): number {
  const hasHydrated = useAppStore((state) => state.hasHydrated);
  const count = useAppStore(selectCartCount);
  return hasHydrated ? count : 0;
}

export function useFavoritesCount(): number {
  return useAppStore((state) =>
    state.hasHydrated ? selectWishlist(state).length : 0,
  );
}

export function CountBadge({
  count,
  className,
}: {
  count: number;
  className?: string;
}) {
  if (count <= 0) return null;
  return (
    <span
      aria-hidden
      className={cn(
        "absolute -end-1 -top-1 grid h-[20px] min-w-[20px] place-items-center rounded-full bg-primary px-1 text-[11.2px] leading-none font-bold text-primary-foreground",
        className,
      )}
    >
      {count > 99 ? "+۹۹" : formatNumber(count)}
    </span>
  );
}

/** For screen readers: the badge itself is only a number. */
export function countLabel(label: string, count: number): string {
  return count > 0 ? `${label}، ${formatNumber(count)} کالا` : label;
}
