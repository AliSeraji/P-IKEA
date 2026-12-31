"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { CartItem } from "@/lib/cart/items";
import { formatNumber, formatToman } from "@/lib/format";
import { CART_LABEL, CART_PATH } from "../cart";
import type { useCart } from "../use-cart";
import { LineSummary } from "./line-summary";

const SHOWN_ITEMS = 3;

function PreviewRow({
  item: { href, image, name, label, line, status, total },
  onNavigate,
}: {
  item: CartItem;
  onNavigate: () => void;
}) {
  return (
    <li>
      <Link
        href={href}
        onNavigate={onNavigate}
        className="block rounded-[6px] p-[6px] transition-colors outline-none hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring"
      >
        <LineSummary
          image={image}
          name={name}
          label={label}
          quantity={line.quantity}
          end={
            status === "sold_out" ? (
              "ناموجود"
            ) : (
              <span className="font-price">{formatToman(total)}</span>
            )
          }
        />
      </Link>
    </li>
  );
}

function PreviewRowSkeleton() {
  return (
    <li className="grid grid-cols-[56px_minmax(0,1fr)] items-center gap-[12px] p-[6px]">
      <Skeleton className="aspect-square rounded-[4px]" />
      <span className="flex flex-col gap-[8px]">
        <Skeleton className="h-[14px] w-3/4 rounded-[4px]" />
        <Skeleton className="h-[12px] w-1/2 rounded-[4px]" />
      </span>
    </li>
  );
}

type CartPreviewProps = {
  cart: ReturnType<typeof useCart>;
  onNavigate: () => void;
};

/** The newest lines of the cart, for the header's cart button. */
export function CartPreview({ cart, onNavigate }: CartPreviewProps) {
  const { lines, items, subtotal, isReady, hasFailed } = cart;
  const isLoading = !isReady || cart.isLoading;
  const isEmpty = isReady && lines.length === 0;
  const hiddenCount = items.length - SHOWN_ITEMS;

  function renderItems() {
    if (isEmpty) {
      return (
        <p className="px-[6px] text-muted-foreground">سبد خرید شما خالی است.</p>
      );
    }
    if (hasFailed) {
      return (
        <p className="px-[6px] text-muted-foreground">
          کالاها بارگذاری نشدند. اتصال اینترنت را بررسی کنید.
        </p>
      );
    }
    return (
      <>
        <ul aria-busy={isLoading} className="flex flex-col gap-[4px]">
          {isLoading
            ? lines
                .slice(0, SHOWN_ITEMS)
                .map(({ productId, variantId }) => (
                  <PreviewRowSkeleton key={`${productId}/${variantId}`} />
                ))
            : items
                .slice(0, SHOWN_ITEMS)
                .map((item) => (
                  <PreviewRow
                    key={item.key}
                    item={item}
                    onNavigate={onNavigate}
                  />
                ))}
        </ul>
        {!isLoading && hiddenCount > 0 && (
          <p className="px-[6px] text-[13px]/[20px] text-muted-foreground">
            و {formatNumber(hiddenCount)} کالای دیگر
          </p>
        )}
        <div className="flex justify-between gap-[16px] border-t px-[6px] pt-[12px]">
          <span>جمع کل</span>
          {isLoading ? (
            <Skeleton className="h-[20px] w-[96px] rounded-[4px]" />
          ) : (
            <span className="font-price font-medium">
              {formatToman(subtotal)}
            </span>
          )}
        </div>
      </>
    );
  }

  return (
    <>
      <p className="px-[6px] text-[16px]/[24px] font-bold">{CART_LABEL}</p>
      {renderItems()}
      <Button asChild className="h-[44px]">
        <Link
          href={isEmpty ? "/categories" : CART_PATH}
          onNavigate={onNavigate}
        >
          {isEmpty ? "مشاهده محصولات" : "مشاهده سبد خرید"}
        </Link>
      </Button>
    </>
  );
}
