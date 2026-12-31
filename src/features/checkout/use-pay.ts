import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useState } from "react";
import { useActionRequest } from "@/hooks/use-action-request";
import type { PayResult } from "@/lib/checkout/orders";

/** Runs an action that opens a payment, and then goes to the gateway. */
export function usePay() {
  const router = useRouter();
  const { pending, error, run } = useActionRequest();
  const [isLeaving, setIsLeaving] = useState(false);

  // The button must work again when the customer comes back: Next and the browser both keep pages.
  useLayoutEffect(() => () => setIsLeaving(false), []);
  useEffect(() => {
    const onShow = (event: PageTransitionEvent) => {
      if (event.persisted) setIsLeaving(false);
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  const pay = (action: () => Promise<PayResult>) =>
    run(action, (result) => {
      if (!("url" in result)) return;
      setIsLeaving(true);
      if (result.url.startsWith("/")) router.push(result.url);
      else window.location.assign(result.url);
    });

  return { pay, isPending: pending || isLeaving, error };
}
