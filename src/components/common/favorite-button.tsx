"use client";

import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store";
import { selectWishlist } from "@/store/selectors";

type FavoriteButtonProps = {
  productId: string;
  productName: string;
  onRemove?: () => void;
  className?: string;
};

/** The heart: adds the product to the favourites or takes it out. */
export function FavoriteButton({
  productId,
  productName,
  onRemove,
  className,
}: FavoriteButtonProps) {
  const isFavorite = useAppStore(
    (state) => state.hasHydrated && selectWishlist(state).includes(productId),
  );
  const toggleWishlist = useAppStore((state) => state.toggleWishlist);

  return (
    <button
      type="button"
      aria-pressed={isFavorite}
      aria-label={`${productName} در علاقه‌مندی‌ها`}
      title={isFavorite ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
      data-slot="favorite"
      onClick={() => {
        toggleWishlist(productId);
        if (isFavorite) onRemove?.();
      }}
      className={cn(
        "relative grid size-[44px] shrink-0 cursor-pointer touch-manipulation place-items-center rounded-full border border-divider transition-[scale,border-color] duration-150 ease-out outline-none hover:border-foreground focus-visible:ring-2 focus-visible:ring-ring active:scale-90 motion-reduce:transition-none",
        className,
      )}
    >
      <Heart aria-hidden strokeWidth={1.5} className="size-[22px]" />
      <Heart
        aria-hidden
        strokeWidth={1.5}
        className={cn(
          "absolute size-[22px] fill-favorite text-favorite transition-[scale,opacity] duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none",
          !isFavorite && "scale-50 opacity-0",
        )}
      />
    </button>
  );
}
