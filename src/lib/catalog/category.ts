import type { Category } from "@/types/catalog";

export function sortCategories(categories: Category[]): Category[] {
  return [...categories].sort((a, b) => a.order - b.order);
}

export function categoryHref(category: Pick<Category, "slug">): string {
  return `/categories/${encodeURIComponent(category.slug)}`;
}

/** Route params of non-ASCII slugs arrive percent-encoded. Returns null for malformed input. */
export function decodeSlug(param: string): string | null {
  try {
    return decodeURIComponent(param);
  } catch {
    return null;
  }
}
