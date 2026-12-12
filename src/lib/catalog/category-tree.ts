import type { Category, CategoryNode } from "@/types/catalog";

export function buildCategoryTree(categories: Category[]): CategoryNode[] {
  const nodes = new Map<string, CategoryNode>(
    categories.map((category) => [category.id, { ...category, children: [] }]),
  );
  const roots: CategoryNode[] = [];

  for (const node of nodes.values()) {
    const parent = node.parentId ? nodes.get(node.parentId) : undefined;
    if (parent) parent.children.push(node);
    else roots.push(node);
  }

  const sortByOrder = (list: CategoryNode[]) => {
    list.sort((a, b) => a.order - b.order);
    list.forEach((node) => sortByOrder(node.children));
  };
  sortByOrder(roots);

  return roots;
}

export function categoryHref(category: Pick<Category, "slug">): string {
  return `/categories/${encodeURIComponent(category.slug)}`;
}
