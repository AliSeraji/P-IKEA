"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { formatNumber } from "@/lib/format";
import { CountBadge, countLabel, useCartCount } from "./count-badge";

export function CartButton() {
  const count = useCartCount();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label={countLabel("سبد خرید", count)}
          className="relative"
        >
          <ShoppingBag aria-hidden className="size-[20px]" />
          <CountBadge count={count} />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[288px]">
        <div className="flex flex-col gap-3">
          <p className="font-bold">سبد خرید</p>
          <p className="text-[14px]/[20px] text-muted-foreground">
            {count > 0
              ? `${formatNumber(count)} کالا در سبد خرید شما است.`
              : "سبد خرید شما خالی است."}
          </p>
          <Button asChild>
            <Link href={count > 0 ? "/cart" : "/categories"} onNavigate={close}>
              {count > 0 ? "مشاهده سبد خرید" : "مشاهده محصولات"}
            </Link>
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
