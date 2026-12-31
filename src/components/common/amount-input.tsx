"use client";

import { useLayoutEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { formatNumber, toEnglishDigits } from "@/lib/format";

const MAX_DIGITS = 11;
const DIGIT = /\p{Nd}/u;

type AmountInputProps = {
  label: string;
  placeholder?: string;
  amount: number | null;
  onAmountChange: (amount: number | null) => void;
  /** Whether 0 is an amount too, not the same as an empty field. */
  allowsZero?: boolean;
  isInvalid?: boolean;
};

/** An amount in Toman. Groups the digits while typing, and keeps the cursor behind the same digit. */
export function AmountInput({
  label,
  placeholder,
  amount,
  onAmountChange,
  allowsZero = false,
  isInvalid,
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
        aria-invalid={isInvalid || undefined}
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
          const isEmpty =
            digits === "" || (!allowsZero && Number(digits) === 0);
          onAmountChange(isEmpty ? null : Number(digits));
        }}
        className="h-[44px] text-end text-[16px] md:text-[14px] dark:bg-transparent"
      />
    </label>
  );
}
