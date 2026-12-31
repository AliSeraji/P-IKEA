import type { ComponentProps } from "react";
import { Loader } from "@/components/common/loader";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type MainButtonProps = ComponentProps<typeof Button> & { isPending?: boolean };

/** The one button of a checkout page that leads on. */
export function MainButton({
  isPending = false,
  disabled,
  className,
  children,
  asChild,
  ...props
}: MainButtonProps) {
  return (
    <Button
      disabled={disabled || isPending}
      asChild={asChild}
      className={cn(
        "h-[52px] w-full rounded-[2px] text-[16px]/[24px]",
        className,
      )}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {isPending && <Loader variant="inline" label="کمی صبر کنید…" />}
          {children}
        </>
      )}
    </Button>
  );
}
