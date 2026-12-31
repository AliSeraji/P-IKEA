import type { NavCategory } from "@/components/layout/nav-types";
import { DEFAULT_LIST_STATE, listHref } from "@/lib/catalog/search-params";
import type { ImageAsset } from "@/types/catalog";

export const SEARCH_PATH = "/search";
export const SUGGESTIONS_ENDPOINT = "/api/search/suggestions";

export type SuggestedProduct = {
  id: string;
  name: string;
  href: string;
  price: number;
  isSoldOut: boolean;
  image: ImageAsset | null;
};

export type SearchSuggestions = {
  categories: NavCategory[];
  products: SuggestedProduct[];
  /** All products the search finds, not only the suggested ones. */
  total: number;
};

export type SearchOption = { key: string; href: string } & (
  | { kind: "category"; category: NavCategory }
  | { kind: "product"; product: SuggestedProduct }
  | { kind: "all"; total: number }
);

/** Everything the arrow keys walk through, in the order of the list. */
export function toSearchOptions(
  search: string,
  { categories, products, total }: SearchSuggestions,
): SearchOption[] {
  return [
    ...categories.map((category) => ({
      kind: "category" as const,
      key: `category-${category.id}`,
      href: category.href,
      category,
    })),
    ...products.map((product) => ({
      kind: "product" as const,
      key: `product-${product.id}`,
      href: product.href,
      product,
    })),
    ...(total > 0
      ? [
          {
            kind: "all" as const,
            key: "all",
            href: listHref(SEARCH_PATH, DEFAULT_LIST_STATE, search),
            total,
          },
        ]
      : []),
  ];
}
