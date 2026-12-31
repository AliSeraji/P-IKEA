import { useProducts } from "@/hooks/use-products";
import { type CartProduct, resolveCart, summarizeCart } from "@/lib/cart/items";
import { CART_PRODUCTS_ENDPOINT } from "@/lib/catalog/products-api";
import { useAppStore } from "@/store";
import { selectCartLines, selectIsCartReady } from "@/store/selectors";
import { loadUserCart } from "./cart-sync";

/** The visitor's cart with its products, newest first. Loads nothing while `isActive` is false. */
export function useCart(isActive = true) {
  const isReady = useAppStore(selectIsCartReady);
  const hasUserCartFailed = useAppStore((state) => state.hasUserCartFailed);
  const lines = useAppStore(selectCartLines);
  const newestFirst = [...lines].reverse();
  const { products, goneIds, isLoading, hasFailed, retry } =
    useProducts<CartProduct>(
      CART_PRODUCTS_ENDPOINT,
      [...new Set(newestFirst.map(({ productId }) => productId))],
      isActive,
    );
  const { items, goneLines } = resolveCart(newestFirst, products, goneIds);

  return {
    lines,
    items,
    goneLines,
    ...summarizeCart(items),
    /** The lines aren't known yet, so an empty cart means nothing. */
    isReady,
    isLoading,
    hasFailed: hasFailed || (!isReady && hasUserCartFailed),
    retry: () => {
      if (hasUserCartFailed) void loadUserCart();
      retry();
    },
  };
}
