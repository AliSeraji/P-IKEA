import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { sortCategories } from "@/lib/catalog/category";
import { matchesName, searchTokens } from "@/lib/catalog/search";
import { categoryRepository } from "@/lib/repositories";

export const CATEGORIES_CACHE_TAG = "categories";

export async function getCategories() {
  "use cache";
  cacheLife("hours");
  cacheTag(CATEGORIES_CACHE_TAG);
  return sortCategories(await categoryRepository.list());
}

export async function findCategoriesByName(search: string) {
  const tokens = searchTokens(search) ?? [];
  return (await getCategories()).filter(({ name }) =>
    matchesName(name, tokens),
  );
}

export async function getCategoryBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(CATEGORIES_CACHE_TAG);
  return categoryRepository.findBySlug(slug);
}
