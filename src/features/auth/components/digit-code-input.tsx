"use client";

import { useContext } from "react";
import { OTPInputContext } from "input-otp";
import { cn } from "cn";
import { InputOTP, InputOTPGroup } from "@/components/ui/input-otp";
import { toEnglishDigits, toPersianDigits } from "@/lib/format";

const DIGIT_PATTERN = "^[0-9۰-۹٠-٩]*$";

type DigitCodeInputProps = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  onComplete?: (value: string) => void;
  length?: number;
  masked?: boolean;
  autoComplete: "one-time-code" | "current-password" | "new-password";
  disabled?: boolean;
  invalid?: boolean;
  autoFocus?: boolean;
  "aria-label"?: string;
  "aria-describedby"?: string;
};

function DigitSlot({ index, masked }: { index: number; masked: boolean }) {
  const context = useContext(OTPInputContext);
  const { char, hasFakeCaret, isActive } = context?.slots[index] ?? {};

  return (
    <div
      data-active={isActive}
      className={cn(
        "relative flex size-[44px] items-center justify-center border-y border-e border-input bg-input/30 text-[18px]/[28px] font-medium transition-[box-shadow,border-color] first:rounded-s-[10px] first:border-s last:rounded-e-[10px] sm:size-[48px]",
        "data-[active=true]:z-10 data-[active=true]:border-ring data-[active=true]:ring-3 data-[active=true]:ring-ring/50",
        "group-has-[[aria-invalid=true]]/otp:border-destructive",
      )}
    >
      {char ? (masked ? "•" : toPersianDigits(char)) : null}
      {hasFakeCaret && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-[20px] w-px animate-caret-blink bg-foreground duration-1000" />
        </div>
      )}
    </div>
  );
}

/** Six-box numeric code field. Accepts Persian/Arabic digits and always reports English digits. */
export function DigitCodeInput({
  value,
  onChange,
  onComplete,
  length = 6,
  masked = false,
  invalid = false,
  ...props
}: DigitCodeInputProps) {
  const normalize = (raw: string) =>
    toEnglishDigits(raw).replace(/\D/g, "").slice(0, length);

  return (
    <div dir="ltr" className="flex justify-center">
      <InputOTP
        {...props}
        maxLength={length}
        value={value}
        onChange={(next) => onChange(normalize(next))}
        onComplete={(next: string) => onComplete?.(normalize(next))}
        pattern={DIGIT_PATTERN}
        pasteTransformer={normalize}
        inputMode="numeric"
        aria-invalid={invalid || undefined}
        containerClassName="group/otp"
      >
        <InputOTPGroup>
          {Array.from({ length }, (_, index) => (
            <DigitSlot key={index} index={index} masked={masked} />
          ))}
        </InputOTPGroup>
      </InputOTP>
    </div>
  );
}
