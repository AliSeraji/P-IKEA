import "server-only";
import { env } from "@/lib/env";
import { mockPaymentProvider } from "./mock-provider";
import type { PaymentProvider } from "./types";

const PROVIDERS: Record<typeof env.PAYMENT_PROVIDER, PaymentProvider> = {
  mock: mockPaymentProvider,
};

/** The gateway for new payments. */
export const paymentProvider = PROVIDERS[env.PAYMENT_PROVIDER];

/** The gateway that an existing payment was started with. */
export function findPaymentProvider(name: string): PaymentProvider | null {
  return Object.values(PROVIDERS).find((item) => item.name === name) ?? null;
}
