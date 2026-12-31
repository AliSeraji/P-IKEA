import "server-only";
import { randomBytes } from "node:crypto";
import { getSessionSecret } from "@/lib/auth/secret";
import {
  createSignedToken,
  type TokenPayload,
  verifySignedToken,
} from "@/lib/auth/signed-token";
import { testPaymentPath } from "../paths";
import type { PaymentProvider } from "./types";

const RESULT_PARAM = "result";
const RESULT_TTL_MS = 30 * 60 * 1000;

type TestResult = TokenPayload & {
  typ: "test_payment";
  reference: string;
  isPaid: boolean;
};

/** The query of the link that ends a test payment. Signed, so only our test page can make one. */
export function testPaymentResult(reference: string, isPaid: boolean): string {
  const token = createSignedToken<TestResult>(
    {
      typ: "test_payment",
      reference,
      isPaid,
      exp: Date.now() + RESULT_TTL_MS,
    },
    getSessionSecret(),
  );
  return new URLSearchParams({ [RESULT_PARAM]: token }).toString();
}

/** Stands in for a gateway: a page of our own with "paid" and "not paid" buttons. */
export const mockPaymentProvider: PaymentProvider = {
  name: "mock",
  isTest: true,
  async start({ paymentId }) {
    return {
      ok: true,
      reference: randomBytes(8).toString("hex").toUpperCase(),
      url: testPaymentPath(paymentId),
    };
  },
  async verify({ reference, params }) {
    const result = verifySignedToken<TestResult>(
      params.get(RESULT_PARAM) ?? undefined,
      "test_payment",
      getSessionSecret(),
    );
    if (result?.reference !== reference)
      return { ok: false, reason: "invalid result" };
    return result.isPaid
      ? { ok: true, trackingCode: `TEST-${reference}` }
      : { ok: false, reason: "not paid" };
  },
};
