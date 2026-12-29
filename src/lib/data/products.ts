import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { productRepository } from "@/lib/repositories";

export const PRODUCTS_CACHE_TAG = "products";

const FEATURED_COUNT = 12;
const RELATED_COUNT = 8;

export async function getFeaturedProducts() {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_CACHE_TAG);
  const { items } = await productRepository.list({
    page: 1,
    pageSize: FEATURED_COUNT,
  });
  return items;
}

export async function getCategoryProducts(
  categoryId: string,
  { page, pageSize }: { page: number; pageSize: number },
) {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_CACHE_TAG);
  return productRepository.list({ categoryIds: [categoryId], page, pageSize });
}

export async function getProductSlugs() {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_CACHE_TAG);
  const { items } = await productRepository.list({
    page: 1,
    pageSize: Number.MAX_SAFE_INTEGER,
  });
  return items.map(({ slug, updatedAt }) => ({ slug, updatedAt }));
}

export async function getProductBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_CACHE_TAG);
  return productRepository.findBySlug(slug);
}

/** Other products of the same category. */
export async function getRelatedProducts(
  categoryId: string,
  productId: string,
) {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_CACHE_TAG);
  const { items } = await productRepository.list({
    categoryIds: [categoryId],
    page: 1,
    pageSize: RELATED_COUNT + 1,
  });
  return items.filter(({ id }) => id !== productId).slice(0, RELATED_COUNT);
}
