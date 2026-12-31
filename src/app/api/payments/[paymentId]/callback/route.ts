import type { NextRequest } from "next/server";
import { env } from "@/lib/env";

/** Where a payment gateway sends the customer. It proves nothing: the gateway itself is asked. */
export async function GET(
  request: NextRequest,
  { params }: RouteContext<"/api/payments/[paymentId]/callback">,
) {
  const { paymentId } = await params;
  // Payments are in the database, which isn't there without login.
  if (!env.AUTH_ENABLED) return new Response(null, { status: 404 });
  const { finishPayment } = await import("@/lib/checkout/orders");
  const path = await finishPayment(paymentId, request.nextUrl.searchParams);
  if (!path) return new Response(null, { status: 404 });
  return new Response(null, { status: 303, headers: { Location: path } });
}
