"use client";

import { useState } from "react";
import { AmountInput } from "@/components/common/amount-input";
import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/format";

type Range = { min: number | null; max: number | null };

type PriceFilterProps = {
  /** The cheapest and most expensive product of the list. */
  limits: { min: number; max: number };
  chosen: Range;
  onApply: (range: Range) => void;
};

export function PriceFilter({ limits, chosen, onApply }: PriceFilterProps) {
  const [draft, setDraft] = useState<Range | null>(null);
  const { min, max } = draft ?? chosen;

  function apply() {
    if (!draft) return;
    const isReversed = min !== null && max !== null && min > max;
    onApply(isReversed ? { min: max, max: min } : { min, max });
    setDraft(null);
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        apply();
      }}
      className="flex flex-col gap-[12px]"
    >
      <div className="flex gap-[8px]">
        <AmountInput
          label="از (تومان)"
          placeholder={formatNumber(limits.min)}
          amount={min}
          onAmountChange={(value) => setDraft({ min: value, max })}
        />
        <AmountInput
          label="تا (تومان)"
          placeholder={formatNumber(limits.max)}
          amount={max}
          onAmountChange={(value) => setDraft({ min, max: value })}
        />
      </div>
      <Button type="submit" disabled={!draft} className="h-[44px]">
        اعمال قیمت
      </Button>
    </form>
  );
}
