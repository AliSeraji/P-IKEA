import type { Product } from "@/types/catalog";

/** What a product card shows. Smaller than the whole product, for lists that the browser loads itself. */
export type CardProduct = Pick<
  Product,
  | "id"
  | "slug"
  | "name"
  | "images"
  | "price"
  | "variants"
  | "hasLight"
  | "availability"
  | "stock"
  | "maxPerOrder"
>;

export function toCardProduct(product: Product): CardProduct {
  const { id, slug, name, price, hasLight, availability, stock, maxPerOrder } =
    product;
  return {
    id,
    slug,
    name,
    price,
    hasLight,
    availability,
    stock,
    maxPerOrder,
    images: product.images.slice(0, 1),
    variants: product.variants
      .slice(0, 1)
      .map((variant) => ({ ...variant, images: [] })),
  };
}

/** The most of it that one order can have. */
export function orderLimit({
  stock,
  maxPerOrder,
}: Pick<Product, "stock" | "maxPerOrder">): number {
  return Math.min(stock, maxPerOrder ?? Infinity);
}

export function productHref(product: Pick<Product, "slug">): string {
  return `/products/${encodeURIComponent(product.slug)}`;
}
