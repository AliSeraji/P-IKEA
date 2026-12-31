"use client";

import { ShoppingBag } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CART_LABEL } from "@/features/cart/cart";
import { CartPreview } from "@/features/cart/components/cart-preview";
import { useCart } from "@/features/cart/use-cart";
import { CountBadge, countLabel, useCartCount } from "./count-badge";

export function CartButton() {
  const count = useCartCount();
  const [open, setOpen] = useState(false);
  const cart = useCart(open);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label={countLabel(CART_LABEL, count)}
          className="relative"
        >
          <ShoppingBag aria-hidden className="size-[20px]" />
          <CountBadge count={count} />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        data-header-tone
        align="end"
        aria-label={CART_LABEL}
        className="relative max-h-(--radix-popover-content-available-height) w-[340px] gap-[12px] overflow-y-auto"
      >
        <CartPreview cart={cart} onNavigate={() => setOpen(false)} />
      </PopoverContent>
    </Popover>
  );
}
