"use client";

import { Trash2 } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { CartStepper } from "@/components/common/product-card/cart-stepper";
import { Skeleton } from "@/components/ui/skeleton";
import type { CartItem } from "@/lib/cart/items";
import { formatNumber, formatToman } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store";
import { CartPhoto } from "./cart-photo";

// Phones: photo and name, and under them the controls with the line's total. From `sm` up the total
// moves to the top corner and the controls go beside the photo.
const ROW =
  "grid grid-cols-[96px_minmax(0,1fr)_auto] gap-x-[16px] gap-y-[12px] py-[20px] sm:grid-cols-[128px_minmax(0,1fr)_auto] sm:grid-rows-[1fr_auto] sm:gap-x-[20px] md:py-[24px]";
const PHOTO = "sm:row-span-2 sm:self-start";
const CONTROLS = "col-span-2 flex items-center gap-[4px] sm:col-start-2";

function Notice({ children }: { children: ReactNode }) {
  return (
    <p className="mt-[8px] flex flex-wrap items-center gap-x-[12px] text-[14px]/[24px] text-stock-low">
      {children}
    </p>
  );
}

type CartRowProps = {
  item: CartItem;
  /** Called after the line was taken out of the cart. */
  onRemove: () => void;
};

export function CartRow({ item, onRemove }: CartRowProps) {
  const setCartQuantity = useAppStore((state) => state.setCartQuantity);
  const removeFromCart = useAppStore((state) => state.removeFromCart);
  const { line, name, label, fullName, unitPrice, limit, status, total } = item;
  const isSoldOut = status === "sold_out";

  return (
    <li className={ROW}>
      <CartPhoto
        image={item.image}
        sizes="(min-width: 640px) 128px, 96px"
        className={cn(PHOTO, isSoldOut && "opacity-50")}
      />

      <div className="col-span-2 min-w-0 sm:col-span-1">
        <h2 className="text-[15px]/[26px] font-bold sm:text-[16px]/[28px]">
          <Link
            href={item.href}
            className="rounded-[2px] underline-offset-[6px] outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          >
            {name}
          </Link>
        </h2>
        {label && (
          <p className="text-[14px]/[24px] text-muted-foreground">{label}</p>
        )}
        <p className="text-[14px]/[24px] text-muted-foreground">
          قیمت هر عدد:{" "}
          <span className="font-price whitespace-nowrap">
            {formatToman(unitPrice)}
          </span>
        </p>
        {isSoldOut && (
          <Notice>این کالا فعلاً ناموجود است و در جمع سبد حساب نشده است.</Notice>
        )}
        {status === "over_limit" && (
          <Notice>
            از این کالا حداکثر {formatNumber(limit)} عدد می‌توانید سفارش دهید.
            <button
              type="button"
              onClick={() => setCartQuantity(line, limit)}
              className="min-h-[44px] rounded-[4px] font-bold underline underline-offset-[6px] outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              تغییر به {formatNumber(limit)} عدد
            </button>
          </Notice>
        )}
      </div>

      <div className={CONTROLS}>
        {!isSoldOut && (
          <CartStepper
            productId={line.productId}
            variantId={line.variantId}
            productName={fullName}
            max={limit}
            onRemove={onRemove}
            className="rounded-[4px] border border-divider text-foreground backdrop-blur-none [--glass-button-from:transparent] [--glass-button-to:transparent] [--glass-step:rgb(27_27_27/0.06)] [--glyph-size:16px] [--tab-h:44px] [--tab-w:132px]"
          />
        )}
        <button
          type="button"
          data-slot="cart-remove"
          aria-label={`حذف ${fullName} از سبد خرید`}
          onClick={() => {
            removeFromCart([line]);
            onRemove();
          }}
          className={cn(
            "flex h-[44px] min-w-[44px] touch-manipulation items-center justify-center gap-[6px] rounded-[4px] px-[10px] text-[14px]/[20px] text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
            isSoldOut && "-ms-[10px]",
          )}
        >
          <Trash2 aria-hidden strokeWidth={1.5} className="size-[20px]" />
          <span className="max-sm:hidden">حذف</span>
        </button>
      </div>

      {!isSoldOut && (
        <p className="self-center font-price text-[16px]/[28px] font-medium whitespace-nowrap sm:col-start-3 sm:row-start-1 sm:self-start">
          <span className="sr-only">جمع این کالا: </span>
          {formatToman(total)}
        </p>
      )}
    </li>
  );
}

export function CartRowSkeleton() {
  return (
    <li className={ROW}>
      <Skeleton className={cn("aspect-square rounded-[4px]", PHOTO)} />
      <div className="col-span-2 flex flex-col gap-[10px] pt-[4px] sm:col-span-1">
        <Skeleton className="h-[18px] w-3/4 rounded-[4px]" />
        <Skeleton className="h-[14px] w-1/3 rounded-[4px]" />
        <Skeleton className="h-[14px] w-1/2 rounded-[4px]" />
      </div>
      <div className={CONTROLS}>
        <Skeleton className="h-[44px] w-[132px] rounded-[4px]" />
      </div>
    </li>
  );
}
