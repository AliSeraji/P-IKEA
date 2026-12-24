import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { productRepository } from "@/lib/repositories";

export const PRODUCTS_CACHE_TAG = "products";

const FEATURED_COUNT = 12;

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
