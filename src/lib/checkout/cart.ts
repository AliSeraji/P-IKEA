import "server-only";
import {
  type CartItem,
  type CartProduct,
  resolveCart,
  summarizeCart,
  toCartProduct,
} from "@/lib/cart/items";
import { getProductsByIds } from "@/lib/data/products";
import { cartRepository } from "@/lib/repositories/shop";
import type { CartLine } from "@/types/cart";

export async function loadCartProducts(
  lines: CartLine[],
): Promise<CartProduct[]> {
  const ids = [...new Set(lines.map(({ productId }) => productId))];
  return (await getProductsByIds(ids)).map(toCartProduct);
}

/** Puts a guest cart into the account's cart and returns the result. */
export async function mergeGuestCart(userId: string, guestLines: CartLine[]) {
  if (guestLines.length > 0) {
    const products = await loadCartProducts(guestLines);
    const { items } = resolveCart(guestLines, products, []);
    await cartRepository.merge(
      userId,
      guestLines.map((line) => ({
        ...line,
        limit: items.find((item) => item.line === line)?.limit ?? null,
      })),
    );
  }
  return cartRepository.list(userId);
}

export type OrderableCart = {
  items: CartItem[];
  count: number;
  subtotal: number;
};

/**
 * What can be ordered right now, at today's prices, newest first as in the cart. Sold out products
 * stay behind in the cart. Null when there is nothing to order, or more of something than there is:
 * the cart page explains it.
 */
export async function getOrderableCart(
  lines: CartLine[],
): Promise<OrderableCart | null> {
  const { items } = resolveCart(
    [...lines].reverse(),
    await loadCartProducts(lines),
    [],
  );
  const orderable = items.filter(({ status }) => status !== "sold_out");
  if (
    orderable.length === 0 ||
    orderable.some(({ status }) => status === "over_limit")
  )
    return null;
  return { items: orderable, ...summarizeCart(orderable) };
}
