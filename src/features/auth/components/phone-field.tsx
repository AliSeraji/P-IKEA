"use client";

import { useId, type ReactNode } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

type PhoneFieldProps = {
  registration: UseFormRegisterReturn;
  error?: string;
  description?: ReactNode;
  autoFocus?: boolean;
};

export function PhoneField({
  registration,
  error,
  description,
  autoFocus,
}: PhoneFieldProps) {
  const id = useId();
  return (
    <Field data-invalid={Boolean(error) || undefined}>
      <FieldLabel htmlFor={id}>شماره موبایل</FieldLabel>
      <Input
        id={id}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        dir="ltr"
        placeholder="09xxxxxxxxx"
        autoFocus={autoFocus}
        className="h-[44px] text-center text-[18px]/[28px] tracking-wider"
        aria-invalid={Boolean(error) || undefined}
        {...registration}
      />
      {error ? (
        <FieldError>{error}</FieldError>
      ) : description ? (
        <FieldDescription>{description}</FieldDescription>
      ) : null}
    </Field>
  );
}
