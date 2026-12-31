import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { cartLines } from "@/lib/db/schema";
import type { CartLineKey } from "@/types/cart";
import type { CartRepository } from "../shop-types";

const target = [cartLines.userId, cartLines.productId, cartLines.variantId];

const toKey = (userId: string, { productId, variantId }: CartLineKey) => ({
  userId,
  productId,
  variantId: variantId ?? "",
});

/** All or nothing. A batch also never waits halfway, so two of them can't get in each other's way. */
async function runBatch(
  statements: Parameters<typeof db.batch>[0][number][],
): Promise<void> {
  const [first, ...rest] = statements;
  if (first) await db.batch([first, ...rest]);
}

export const sqliteCartRepository: CartRepository = {
  async list(userId) {
    const rows = await db
      .select()
      .from(cartLines)
      .where(eq(cartLines.userId, userId))
      // The order in which the products were added.
      .orderBy(sql`rowid`);
    return rows.map(({ productId, variantId, quantity }) => ({
      productId,
      variantId: variantId || null,
      quantity,
    }));
  },
  save(userId, lines) {
    return runBatch(
      lines.map(({ quantity, ...line }) => {
        const key = toKey(userId, line);
        return quantity > 0
          ? db
              .insert(cartLines)
              .values({ ...key, quantity })
              .onConflictDoUpdate({ target, set: { quantity } })
          : db
              .delete(cartLines)
              .where(
                and(
                  eq(cartLines.userId, key.userId),
                  eq(cartLines.productId, key.productId),
                  eq(cartLines.variantId, key.variantId),
                ),
              );
      }),
    );
  },
  merge(userId, lines) {
    return runBatch(
      lines.map(({ limit, quantity, ...line }) => {
        const most = Math.max(1, limit ?? Number.MAX_SAFE_INTEGER);
        return db
          .insert(cartLines)
          .values({
            ...toKey(userId, line),
            quantity: Math.min(quantity, most),
          })
          .onConflictDoUpdate({
            target,
            set: {
              quantity: sql`min(${cartLines.quantity} + ${quantity}, ${most})`,
            },
          });
      }),
    );
  },
};
