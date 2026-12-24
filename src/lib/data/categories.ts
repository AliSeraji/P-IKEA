import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { sortCategories } from "@/lib/catalog/category";
import { categoryRepository } from "@/lib/repositories";

export const CATEGORIES_CACHE_TAG = "categories";

export async function getCategories() {
  "use cache";
  cacheLife("hours");
  cacheTag(CATEGORIES_CACHE_TAG);
  return sortCategories(await categoryRepository.list());
}

export async function getCategoryBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(CATEGORIES_CACHE_TAG);
  return categoryRepository.findBySlug(slug);
}
