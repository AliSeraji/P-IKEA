export type StartPaymentRequest = {
  paymentId: string;
  /** Toman. Many Iranian gateways want Rial (× 10). */
  amount: number;
  description: string;
  /** Where the gateway sends the customer afterwards. Real gateways need it with the domain. */
  callbackPath: string;
  /** E.164 */
  phone: string;
};

export type StartPaymentResult =
  { ok: true; reference: string; url: string } | { ok: false; reason: string };

export type VerifyPaymentRequest = {
  reference: string;
  /** The amount that must have been paid. */
  amount: number;
  /** What the gateway added to the callback address. Never proof of a payment by itself. */
  params: URLSearchParams;
};

export type VerifyPaymentResult =
  { ok: true; trackingCode: string } | { ok: false; reason: string };

/**
 * One payment gateway. To add the real one: implement this, list it in `index.ts` and in
 * `PAYMENT_PROVIDER` (env.ts). Nothing else changes.
 */
export interface PaymentProvider {
  readonly name: string;
  /** Moves no money: the pages say so. */
  readonly isTest: boolean;
  start(request: StartPaymentRequest): Promise<StartPaymentResult>;
  /** Asks the gateway itself. Throws when it can't be reached: the payment then stays open. */
  verify(request: VerifyPaymentRequest): Promise<VerifyPaymentResult>;
}
