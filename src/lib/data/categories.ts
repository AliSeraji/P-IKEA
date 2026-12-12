import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { buildCategoryTree } from "@/lib/catalog/category-tree";
import { categoryRepository } from "@/lib/repositories";

export const CATEGORIES_CACHE_TAG = "categories";

export async function getCategoryTree() {
  "use cache";
  cacheLife("hours");
  cacheTag(CATEGORIES_CACHE_TAG);
  return buildCategoryTree(await categoryRepository.list());
}
