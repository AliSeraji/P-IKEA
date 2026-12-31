import { type ComponentProps, useId } from "react";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type TextFieldProps = Omit<ComponentProps<typeof Input>, "id"> & {
  label: string;
  error?: string;
};

/** A labelled text input with its error, for react-hook-form's `register`. */
export function TextField({
  label,
  error,
  className,
  ...input
}: TextFieldProps) {
  const id = useId();
  return (
    <Field data-invalid={Boolean(error) || undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        aria-invalid={Boolean(error) || undefined}
        className={cn(
          "h-[44px] text-[16px] md:text-[14px] dark:bg-transparent",
          className,
        )}
        {...input}
      />
      <FieldError>{error}</FieldError>
    </Field>
  );
}
