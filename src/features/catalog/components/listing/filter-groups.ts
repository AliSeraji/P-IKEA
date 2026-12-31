import type { ListFacet, ProductFacets } from "@/lib/catalog/facets";
import type { ListState } from "@/lib/catalog/search-params";
import { formatNumber } from "@/lib/format";

const GROUPS: { facet: ListFacet; title: string }[] = [
  { facet: "categories", title: "دسته‌بندی" },
  { facet: "colors", title: "رنگ" },
  { facet: "materials", title: "جنس" },
  { facet: "sizes", title: "اندازه (بلندترین ضلع)" },
];

/** The groups that this list has choices for. */
export function visibleGroups(facets: ProductFacets, state: ListState) {
  return GROUPS.map(({ facet, title }) => ({
    facet,
    title,
    options: facets[facet],
    chosen: state[facet] as string[],
  })).filter(({ facet, options, chosen }) =>
    // A category page has only its own category.
    facet === "categories"
      ? options.length > 1 || chosen.length > 0
      : options.length > 0,
  );
}

export function priceLabel({
  minPrice,
  maxPrice,
}: Pick<ListState, "minPrice" | "maxPrice">): string | null {
  const from = minPrice !== null && `از ${formatNumber(minPrice)}`;
  const to = maxPrice !== null && `تا ${formatNumber(maxPrice)}`;
  const range = [from, to].filter(Boolean).join(" ");
  return range ? `${range} تومان` : null;
}
