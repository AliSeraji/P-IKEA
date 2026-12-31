import { Button } from "@/components/ui/button";

/** For products that the browser loads itself. */
export function LoadFailed({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center gap-[16px] py-[32px] text-center">
      <p className="text-[16px]/[28px]">
        کالاها بارگذاری نشدند. اتصال اینترنت را بررسی کنید.
      </p>
      <Button onClick={onRetry} className="h-[44px] px-[20px]">
        تلاش دوباره
      </Button>
    </div>
  );
}
