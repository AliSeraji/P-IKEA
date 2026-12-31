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
>;

export function toCardProduct(product: Product): CardProduct {
  const { id, slug, name, price, hasLight, availability, stock } = product;
  return {
    id,
    slug,
    name,
    price,
    hasLight,
    availability,
    stock,
    images: product.images.slice(0, 1),
    variants: product.variants
      .slice(0, 1)
      .map((variant) => ({ ...variant, images: [] })),
  };
}

export function productHref(product: Pick<Product, "slug">): string {
  return `/products/${encodeURIComponent(product.slug)}`;
}
