"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatNumber, toEnglishDigits } from "@/lib/format";

const MAX_DIGITS = 11;
const DIGIT = /\p{Nd}/u;

type AmountInputProps = {
  label: string;
  placeholder: string;
  amount: number | null;
  onAmountChange: (amount: number | null) => void;
};

/** Groups the digits while typing, and keeps the cursor behind the same digit. */
function AmountInput({
  label,
  placeholder,
  amount,
  onAmountChange,
}: AmountInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const digitsAfterCursor = useRef<number | null>(null);

  useLayoutEffect(() => {
    const input = inputRef.current;
    if (!input || digitsAfterCursor.current === null) return;
    let position = input.value.length;
    let left = digitsAfterCursor.current;
    while (position > 0 && left > 0) {
      position--;
      if (DIGIT.test(input.value[position])) left--;
    }
    input.setSelectionRange(position, position);
    digitsAfterCursor.current = null;
  });

  return (
    <label className="flex min-w-0 flex-1 flex-col gap-[6px]">
      <span className="text-[13px]/[20px] text-muted-foreground">{label}</span>
      <Input
        ref={inputRef}
        dir="ltr"
        inputMode="numeric"
        autoComplete="off"
        placeholder={placeholder}
        value={amount === null ? "" : formatNumber(amount)}
        onChange={({ target }) => {
          const cursor = target.selectionStart ?? target.value.length;
          digitsAfterCursor.current = [...target.value.slice(cursor)].filter(
            (character) => DIGIT.test(character),
          ).length;
          const digits = toEnglishDigits(target.value)
            .replace(/\D/g, "")
            .slice(0, MAX_DIGITS);
          onAmountChange(Number(digits) || null);
        }}
        className="h-[44px] text-end text-[16px] md:text-[14px] dark:bg-transparent"
      />
    </label>
  );
}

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
