import { categoryHref } from "@/lib/catalog/category";
import type { Category } from "@/types/catalog";

export type NavCategory = {
  id: string;
  name: string;
  href: string;
};

export function toNavCategories(categories: Category[]): NavCategory[] {
  return categories.map((category) => ({
    id: category.id,
    name: category.name.fa,
    href: categoryHref(category),
  }));
}
