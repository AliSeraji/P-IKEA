"use client";

import {
  type ReactNode,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { LoadFailed } from "@/components/common/load-failed";
import { Snackbar } from "@/components/common/snackbar";
import { SUMMARY_COLUMNS } from "@/features/checkout/components/order-summary";
import type { CartItem } from "@/lib/cart/items";
import { formatNumber } from "@/lib/format";
import { useAppStore } from "@/store";
import type { CartLine } from "@/types/cart";
import { useCart } from "../use-cart";
import { CartRow, CartRowSkeleton } from "./cart-row";
import { CartSummary, CartSummarySkeleton } from "./cart-summary";

const LIST = "divide-y divide-divider border-y border-divider";

type RemovedItem = {
  key: string;
  name: string;
  line: CartLine;
  storedIndex: number;
  position: number;
};

function CartSkeleton({ rows }: { rows: number }) {
  return (
    <div aria-hidden className={SUMMARY_COLUMNS}>
      <ul className={LIST}>
        {Array.from({ length: rows }, (_, index) => (
          <CartRowSkeleton key={index} />
        ))}
      </ul>
      <CartSummarySkeleton />
    </div>
  );
}

type CartViewProps = {
  /** Shows while there are no products. */
  emptyContent: ReactNode;
  isCheckoutOpen: boolean;
};

/** The lines of the cart and what they cost. */
export function CartView({ emptyContent, isCheckoutOpen }: CartViewProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const removeFromCart = useAppStore((state) => state.removeFromCart);
  const restoreToCart = useAppStore((state) => state.restoreToCart);
  const {
    isReady,
    lines,
    items,
    goneLines,
    count,
    subtotal,
    isLoading,
    hasFailed,
    retry,
  } = useCart();

  const [removed, setRemoved] = useState<RemovedItem | null>(null);
  const forgetRemoved = useCallback(() => setRemoved(null), []);
  // Next keeps the page alive after you leave it: the message must not wait there.
  useLayoutEffect(() => forgetRemoved, [forgetRemoved]);

  /** The button that was pressed is gone, so the keyboard continues at the one in its place. */
  function focusRow(position: number) {
    requestAnimationFrame(() => {
      const buttons =
        sectionRef.current?.querySelectorAll<HTMLElement>(
          "[data-slot=cart-remove]",
        ) ?? [];
      const button = buttons[Math.min(position, buttons.length - 1)];
      (button ?? sectionRef.current)?.focus({ preventScroll: true });
    });
  }

  function handleRemove({ key, fullName, line }: CartItem, position: number) {
    setRemoved({
      key,
      name: fullName,
      line,
      storedIndex: lines.indexOf(line),
      position,
    });
    focusRow(position);
  }

  function undo({ line, storedIndex, position }: RemovedItem) {
    restoreToCart(line, storedIndex);
    setRemoved(null);
    focusRow(position);
  }

  function renderContent() {
    if (hasFailed) return <LoadFailed onRetry={retry} />;
    if (!isReady) return <CartSkeleton rows={2} />;
    if (lines.length === 0) return emptyContent;
    if (isLoading) return <CartSkeleton rows={lines.length} />;
    return (
      <>
        {goneLines.length > 0 && (
          <p className="flex flex-wrap items-center gap-x-[12px] text-[14px]/[24px]">
            {formatNumber(goneLines.length)} کالای سبد شما دیگر در فروشگاه نیست.
            <button
              type="button"
              onClick={() => removeFromCart(goneLines)}
              className="min-h-[44px] rounded-[4px] underline underline-offset-[6px] outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              حذف از سبد خرید
            </button>
          </p>
        )}
        {items.length > 0 && (
          <div className={SUMMARY_COLUMNS}>
            <ul className={LIST}>
              {items.map((item, position) => (
                <CartRow
                  key={item.key}
                  item={item}
                  onRemove={() => handleRemove(item, position)}
                />
              ))}
            </ul>
            {count > 0 && (
              <CartSummary
                count={count}
                subtotal={subtotal}
                hasTooMany={items.some(({ status }) => status === "over_limit")}
                isCheckoutOpen={isCheckoutOpen}
              />
            )}
          </div>
        )}
      </>
    );
  }

  return (
    <section
      ref={sectionRef}
      tabIndex={-1}
      aria-label="کالاهای سبد خرید"
      aria-busy={!isReady || isLoading}
      className="flex flex-col gap-[12px] outline-none"
    >
      {renderContent()}
      <div role="status">
        {removed && (
          <Snackbar
            key={removed.key}
            message={`«${removed.name}» از سبد خرید حذف شد.`}
            actionLabel="بازگرداندن"
            onAction={() => undo(removed)}
            onClose={forgetRemoved}
          />
        )}
      </div>
    </section>
  );
}
