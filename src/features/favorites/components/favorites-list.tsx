"use client";

import {
  type ReactNode,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { FavoriteButton } from "@/components/common/favorite-button";
import {
  ProductGrid,
  ProductGridSkeleton,
} from "@/components/common/product-grid";
import { Snackbar } from "@/components/common/snackbar";
import { Button } from "@/components/ui/button";
import type { CardProduct } from "@/lib/catalog/product";
import { formatNumber } from "@/lib/format";
import { useAppStore } from "@/store";
import { selectWishlist } from "@/store/selectors";
import { FAVORITES_PART_SIZE } from "../favorites";
import { useProducts } from "../use-products";

const SKELETON_COUNT = 4;

type RemovedProduct = {
  id: string;
  name: string;
  storedIndex: number;
  position: number;
};

/** The saved products, newest first. `emptyContent` shows while there are none. */
export function FavoritesList({ emptyContent }: { emptyContent: ReactNode }) {
  const sectionRef = useRef<HTMLElement>(null);
  const hasHydrated = useAppStore((state) => state.hasHydrated);
  const isGuest = useAppStore((state) => state.user === null);
  const wishlist = useAppStore(selectWishlist);
  const restoreToWishlist = useAppStore((state) => state.restoreToWishlist);
  const removeFromWishlist = useAppStore((state) => state.removeFromWishlist);

  const [shownCount, setShownCount] = useState(FAVORITES_PART_SIZE);
  const [removed, setRemoved] = useState<RemovedProduct | null>(null);
  const forgetRemoved = useCallback(() => setRemoved(null), []);
  // Next keeps the page alive after you leave it: the message must not wait there.
  useLayoutEffect(() => forgetRemoved, [forgetRemoved]);

  const newestFirst = [...wishlist].reverse();
  const { products, goneIds, isLoading, hasFailed, retry } = useProducts(
    newestFirst.slice(0, shownCount),
  );
  const hiddenCount = Math.max(0, wishlist.length - shownCount);

  /** The heart that was pressed is gone, so the keyboard continues at the one in its place. */
  function focusHeart(position: number) {
    requestAnimationFrame(() => {
      const hearts =
        sectionRef.current?.querySelectorAll<HTMLElement>(
          "[data-slot=favorite]",
        ) ?? [];
      const heart = hearts[Math.min(position, hearts.length - 1)];
      (heart ?? sectionRef.current)?.focus({ preventScroll: true });
    });
  }

  function handleRemove({ id, name }: CardProduct, position: number) {
    setRemoved({
      id,
      name: name.fa,
      storedIndex: wishlist.indexOf(id),
      position,
    });
    focusHeart(position);
  }

  function undo({ id, storedIndex, position }: RemovedProduct) {
    restoreToWishlist(id, storedIndex);
    setRemoved(null);
    focusHeart(position);
  }

  function renderContent() {
    if (!hasHydrated) return <ProductGridSkeleton count={SKELETON_COUNT} />;
    if (wishlist.length === 0) return emptyContent;
    if (isLoading && products.length === 0) {
      return (
        <ProductGridSkeleton count={Math.min(wishlist.length, shownCount)} />
      );
    }
    return (
      <>
        <p className="text-[14px]/[24px] text-muted-foreground">
          {formatNumber(wishlist.length - goneIds.length)} کالا
          {isGuest && " · این فهرست فقط در همین مرورگر ذخیره می‌شود."}
        </p>
        {goneIds.length > 0 && (
          <p className="flex flex-wrap items-center gap-x-[12px] text-[14px]/[24px]">
            {formatNumber(goneIds.length)} کالای ذخیره‌شده دیگر در فروشگاه نیست.
            <button
              type="button"
              onClick={() => removeFromWishlist(goneIds)}
              className="min-h-[44px] cursor-pointer rounded-[4px] underline underline-offset-[6px] outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              حذف از فهرست
            </button>
          </p>
        )}
        {products.length > 0 && (
          <ProductGrid
            products={products}
            renderOverlay={(product, position) => (
              <FavoriteButton
                productId={product.id}
                productName={product.name.fa}
                onRemove={() => handleRemove(product, position)}
                className="absolute inset-s-[8px] top-[8px] border-transparent bg-background/90"
              />
            )}
          />
        )}
        {hasFailed ? (
          <div className="flex flex-col items-center gap-[16px] py-[32px] text-center">
            <p className="text-[16px]/[28px]">
              کالاها بارگذاری نشدند. اتصال اینترنت را بررسی کنید.
            </p>
            <Button onClick={retry} className="h-[44px] px-[20px]">
              تلاش دوباره
            </Button>
          </div>
        ) : (
          (hiddenCount > 0 || isLoading) && (
            <Button
              variant="outline"
              disabled={isLoading}
              onClick={() => setShownCount(shownCount + FAVORITES_PART_SIZE)}
              className="h-[44px] self-center px-[20px]"
            >
              {isLoading
                ? "در حال بارگذاری…"
                : `نمایش بیشتر (${formatNumber(hiddenCount)})`}
            </Button>
          )
        )}
      </>
    );
  }

  return (
    <section
      ref={sectionRef}
      tabIndex={-1}
      aria-label="کالاهای ذخیره‌شده"
      aria-busy={!hasHydrated || isLoading}
      className="flex flex-col gap-[20px] outline-none md:gap-[24px]"
    >
      {renderContent()}
      <div role="status">
        {removed && (
          <Snackbar
            key={removed.id}
            message={`«${removed.name}» از علاقه‌مندی‌ها حذف شد.`}
            actionLabel="بازگرداندن"
            onAction={() => undo(removed)}
            onClose={forgetRemoved}
          />
        )}
      </div>
    </section>
  );
}
