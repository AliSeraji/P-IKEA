import type { NextRequest } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/dal";
import type { CartLine } from "@/types/cart";

const MAX_LINES = 200;
const MAX_QUANTITY = 999;

const bodySchema = z.object({
  lines: z
    .array(
      z.object({
        productId: z.string().min(1).max(100),
        variantId: z.string().min(1).max(100).nullable(),
        quantity: z.number().int().min(0).max(MAX_QUANTITY),
      }),
    )
    .max(MAX_LINES),
});

/** Runs with the user and the lines that were sent, or answers why it can't. */
async function withLines(
  request: NextRequest,
  run: (userId: string, lines: CartLine[]) => Promise<Response>,
) {
  const user = await getCurrentUser();
  if (!user) return new Response(null, { status: 401 });
  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return new Response(null, { status: 400 });
  return run(user.id, body.data.lines);
}

/** Adds the cart of a guest (which can be empty) and answers with the account's whole cart. */
export function POST(request: NextRequest) {
  return withLines(request, async (userId, lines) => {
    const { mergeGuestCart } = await import("@/lib/checkout/cart");
    const merged = await mergeGuestCart(
      userId,
      lines.filter(({ quantity }) => quantity > 0),
    );
    return Response.json(
      { lines: merged },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  });
}

/** Saves the lines that changed; 0 removes one. */
export function PATCH(request: NextRequest) {
  return withLines(request, async (userId, lines) => {
    const { cartRepository } = await import("@/lib/repositories/shop");
    await cartRepository.save(userId, lines);
    return new Response(null, { status: 204 });
  });
}
