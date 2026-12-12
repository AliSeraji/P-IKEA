import { categoryHref } from "@/lib/catalog/category-tree";
import type { CategoryNode } from "@/types/catalog";

export type NavCategory = {
  id: string;
  name: string;
  href: string;
  children: NavCategory[];
};

export function toNavCategories(nodes: CategoryNode[]): NavCategory[] {
  return nodes.map((node) => ({
    id: node.id,
    name: node.name.fa,
    href: categoryHref(node),
    children: toNavCategories(node.children),
  }));
}
