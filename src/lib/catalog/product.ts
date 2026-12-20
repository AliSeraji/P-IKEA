import type { Product } from "@/types/catalog";

export function productHref(product: Pick<Product, "slug">): string {
  return `/products/${encodeURIComponent(product.slug)}`;
}
