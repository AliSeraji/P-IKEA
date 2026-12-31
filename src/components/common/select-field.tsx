import { ChevronDown } from "lucide-react";
import { type ComponentProps, useId } from "react";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";

type SelectFieldProps = Omit<ComponentProps<"select">, "id" | "className"> & {
  label: string;
  options: readonly string[];
  error?: string;
};

/** The browser's own list: on phones it is the easiest one for long lists. */
export function SelectField({
  label,
  options,
  error,
  ...select
}: SelectFieldProps) {
  const id = useId();
  return (
    <Field data-invalid={Boolean(error) || undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <span className="relative block">
        <select
          id={id}
          aria-invalid={Boolean(error) || undefined}
          className="h-[44px] w-full cursor-pointer appearance-none rounded-[10px] border border-input bg-transparent ps-2.5 pe-[36px] text-[16px] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive md:text-[14px]"
          {...select}
        >
          {options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute inset-e-[12px] top-[14px] size-[16px]"
        />
      </span>
      <FieldError>{error}</FieldError>
    </Field>
  );
}
