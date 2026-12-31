"use client";

import { useRef, useState } from "react";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store";
import { selectCartQuantity } from "@/store/selectors";

type CartStepperProps = {
  productId: string;
  variantId: string | null;
  productName: string;
  disabled?: boolean;
  /** The plus stops there. */
  max?: number;
  /** Words for a wide button. The plus then stays in a square at the start edge. */
  label?: string;
  /** Called when the last one is taken out with the minus. */
  onRemove?: () => void;
  className?: string;
};

const MOTION = "duration-100 ease-out motion-reduce:transition-none";

// Each side is 52 of the 140 design units wide. From its resting place at the edge, the
// box's centre is 84.6% of that width away, and its middle line another 34.6% inwards.
// With a label the sides are squares, and `cqw` is the width of the button.
const SIDE = cn(
  "absolute inset-y-0 grid touch-manipulation place-items-center transition-[translate,opacity] outline-none disabled:cursor-not-allowed",
  "before:absolute before:inset-0 before:bg-glass-step before:transition-opacity before:duration-100 before:ease-out",
  "before:ring-inset after:absolute after:inset-y-0 after:ring-inset",
  MOTION,
);

// `after` is the tap area, which reaches under the number once open; press and focus effects
// belong on `before`, the visible square. Closed, the whole tab is the button.
const OPEN_FEEDBACK =
  "active:before:bg-current/20 focus-visible:before:ring-2 focus-visible:before:ring-ring";
const CLOSED_FEEDBACK =
  "active:after:bg-white/10 focus-visible:after:ring-2 focus-visible:after:ring-ring";

function Glyph({ path }: { path: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      className="size-[var(--glyph-size,calc(var(--tab-h)*0.4))]"
    >
      <path d={path} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** A plus button that opens into minus / quantity / plus while the product is in the cart. */
export function CartStepper({
  productId,
  variantId,
  productName,
  disabled = false,
  max = Infinity,
  label,
  onRemove,
  className,
}: CartStepperProps) {
  const quantity = useAppStore((state) =>
    selectCartQuantity(state, { productId, variantId }),
  );
  const addToCart = useAppStore((state) => state.addToCart);
  const setCartQuantity = useAppStore((state) => state.setCartQuantity);
  const [lastStep, setLastStep] = useState<"up" | "down" | null>(null);
  const plusRef = useRef<HTMLButtonElement>(null);

  const isOpen = quantity > 0;
  const sideWidth = label ? "w-(--tab-h)" : "w-[37.14%]";
  // Keeps "1" on screen, not "0", while the closing animation runs.
  const shownQuantity = Math.max(quantity, 1);

  const increase = () => {
    addToCart({ productId, variantId, quantity: 1 });
    setLastStep("up");
  };
  const decrease = () => {
    // The minus button is about to disappear; don't drop keyboard focus with it.
    if (quantity === 1) plusRef.current?.focus({ preventScroll: true });
    setCartQuantity({ productId, variantId }, quantity - 1);
    setLastStep("down");
    if (quantity === 1) onRemove?.();
  };

  let status = "";
  if (lastStep) {
    status = isOpen
      ? `${formatNumber(quantity)} عدد ${productName} در سبد خرید`
      : `${productName} از سبد خرید حذف شد`;
  }

  return (
    <div
      role="group"
      aria-label={`تعداد ${productName} در سبد خرید`}
      className={cn(
        "relative h-(--tab-h) w-(--tab-w) overflow-hidden rounded-b-[2px] border-x-[0.6px] border-b-[0.6px] border-glass-border bg-linear-to-b from-glass-button-from to-glass-button-to text-white backdrop-blur-[2px] select-none",
        disabled && !isOpen && "opacity-50",
        label && "@container",
        className,
      )}
    >
      <button
        ref={plusRef}
        type="button"
        disabled={disabled || quantity >= max}
        aria-label={
          disabled
            ? `${productName} ناموجود است`
            : isOpen
              ? `افزایش تعداد ${productName}`
              : label
                ? `${label}: ${productName}`
                : `افزودن ${productName} به سبد خرید`
        }
        onClick={increase}
        className={cn(
          SIDE,
          sideWidth,
          "inset-s-0",
          isOpen
            ? cn(
                OPEN_FEEDBACK,
                "after:start-0 disabled:opacity-50",
                label ? "after:end-[calc(100%-50cqw)]" : "after:-end-[34.6%]",
              )
            : cn(
                CLOSED_FEEDBACK,
                label
                  ? "after:start-0 after:end-[calc(100%-100cqw)] after:transition-colors hover:after:bg-white/8"
                  : "translate-x-[84.6%] before:opacity-0 after:-inset-x-[84.6%] rtl:-translate-x-[84.6%]",
              ),
        )}
      >
        <Glyph path="M12 0v24M0 12h24" />
      </button>

      {label && (
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-y-0 start-(--tab-h) end-0 grid place-items-center text-[16px]/[24px] whitespace-nowrap transition-[translate,opacity]",
            MOTION,
            isOpen && "-translate-y-1/2 opacity-0",
          )}
        >
          {label}
        </span>
      )}

      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 grid place-items-center text-[max(14px,calc(var(--tab-h)*0.333))] leading-none transition-[translate,opacity]",
          MOTION,
          !isOpen && "translate-y-1/2 opacity-0",
        )}
      >
        <span className="flex items-baseline gap-[6px]">
          <span
            key={shownQuantity}
            className={cn(
              "motion-safe:animate-in motion-safe:duration-100 motion-safe:fade-in",
              lastStep === "down"
                ? "motion-safe:slide-in-from-top-3"
                : "motion-safe:slide-in-from-bottom-3",
            )}
          >
            {formatNumber(shownQuantity)}
          </span>
          {label && <span className="text-[14px] font-light">عدد در سبد</span>}
        </span>
      </span>

      <button
        type="button"
        inert={!isOpen}
        aria-label={
          quantity > 1
            ? `کاهش تعداد ${productName}`
            : `حذف ${productName} از سبد خرید`
        }
        onClick={decrease}
        className={cn(
          SIDE,
          sideWidth,
          OPEN_FEEDBACK,
          "end-0 after:end-0",
          label ? "after:start-[calc(100%-50cqw)]" : "after:-start-[34.6%]",
          !isOpen && "-translate-x-[84.6%] opacity-0 rtl:translate-x-[84.6%]",
        )}
      >
        <Glyph path="M0 12h24" />
      </button>

      <span role="status" className="sr-only">
        {status}
      </span>
    </div>
  );
}
