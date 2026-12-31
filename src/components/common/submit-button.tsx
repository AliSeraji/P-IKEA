import type { ComponentProps } from "react";
import { Loader } from "@/components/common/loader";
import { Button } from "@/components/ui/button";

type SubmitButtonProps = ComponentProps<typeof Button> & { pending: boolean };

export function SubmitButton({
  pending,
  disabled,
  children,
  ...props
}: SubmitButtonProps) {
  return (
    <Button
      type="submit"
      size="lg"
      className="h-[44px] w-full"
      disabled={pending || disabled}
      {...props}
    >
      {pending ? <Loader variant="inline" label="در حال ارسال…" /> : null}
      {children}
    </Button>
  );
}
