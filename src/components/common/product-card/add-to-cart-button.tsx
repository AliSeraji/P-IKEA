"use client";

import { Check, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store";

const ADDED_FEEDBACK_MS = 1500;

type AddToCartButtonProps = {
  productId: string;
  variantId: string | null;
  productName: string;
  disabled?: boolean;
  className?: string;
};

export function AddToCartButton({
  productId,
  variantId,
  productName,
  disabled = false,
  className,
}: AddToCartButtonProps) {
  const addToCart = useAppStore((state) => state.addToCart);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (!justAdded) return;
    const timer = setTimeout(() => setJustAdded(false), ADDED_FEEDBACK_MS);
    return () => clearTimeout(timer);
  }, [justAdded]);

  const Icon = justAdded ? Check : Plus;

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        aria-label={
          disabled
            ? `${productName} ناموجود است`
            : `افزودن ${productName} به سبد خرید`
        }
        onClick={() => {
          addToCart({ productId, variantId, quantity: 1 });
          setJustAdded(true);
        }}
        className={cn(
          "grid h-[15cqw] w-[35cqw] place-items-center rounded-b-xs border-x-[0.6px] border-b-[0.6px] border-glass-border bg-linear-to-b from-glass-button-from to-glass-button-to text-white backdrop-blur-[2px] outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
      >
        <Icon
          aria-hidden
          strokeWidth={1}
          absoluteStrokeWidth
          className="size-[max(1rem,6cqw)]"
        />
      </button>
      <span role="status" className="sr-only">
        {justAdded ? `${productName} به سبد خرید اضافه شد` : ""}
      </span>
    </>
  );
}
