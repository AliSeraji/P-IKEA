import { toEnglishDigits } from "@/lib/format";
import {
  COLOR_GROUPS,
  MATERIAL_GROUPS,
  PRODUCT_SORTS,
  type ProductFilters,
  type ProductSort,
  SIZE_GROUPS,
} from "./facets";
import { MAX_SEARCH_LENGTH } from "./search";

/** Query keys that create filtered/sorted variants of list pages (disallowed in robots). */
export const LIST_VARIANT_PARAMS = [
  "sort",
  "minPrice",
  "maxPrice",
  "color",
  "material",
  "size",
  "category",
  "availability",
] as const;

/** What the URL of a product list says: filters, order and page. */
export type ListState = ProductFilters & { sort: ProductSort; page: number };

export const DEFAULT_LIST_STATE: ListState = {
  minPrice: null,
  maxPrice: null,
  colors: [],
  materials: [],
  sizes: [],
  categories: [],
  inStock: false,
  sort: "default",
  page: 1,
};

export type SearchParams = Record<string, string | string[] | undefined>;

const MAX_CATEGORIES = 20;
const LIST_SEPARATOR = ",";

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

function positiveInteger(value: string | string[] | undefined): number | null {
  const digits = toEnglishDigits(first(value));
  if (!/^\d{1,12}$/.test(digits)) return null;
  return Number(digits) || null;
}

function listOf(value: string | string[] | undefined): string[] {
  return [...new Set(first(value).split(LIST_SEPARATOR).filter(Boolean))];
}

/** Keeps the known values, in the order of `options`, so the same choice has one URL. */
function known<T extends string>(
  options: readonly T[],
  value: string | string[] | undefined,
): T[] {
  const chosen = listOf(value);
  return options.filter((option) => chosen.includes(option));
}

/** Anything unknown or broken in the URL is ignored. */
export function parseListState(params: SearchParams): ListState {
  const prices = [
    positiveInteger(params.minPrice),
    positiveInteger(params.maxPrice),
  ];
  const [minPrice, maxPrice] =
    prices[0] !== null && prices[1] !== null && prices[0] > prices[1]
      ? [prices[1], prices[0]]
      : prices;

  return {
    minPrice,
    maxPrice,
    colors: known(COLOR_GROUPS, params.color),
    materials: known(MATERIAL_GROUPS, params.material),
    sizes: known(SIZE_GROUPS, params.size),
    categories: listOf(params.category).slice(0, MAX_CATEGORIES).sort(),
    inStock: first(params.availability) === "in_stock",
    sort:
      PRODUCT_SORTS.find((sort) => sort === first(params.sort)) ?? "default",
    page: positiveInteger(params.page) ?? 1,
  };
}

export function parseSearchQuery(params: SearchParams): string {
  return first(params.q)
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, MAX_SEARCH_LENGTH);
}

export function listHref(
  pathname: string,
  state: ListState,
  search?: string,
): string {
  const params = new URLSearchParams();
  const set = (key: string, value: string | number | null) => {
    if (value) params.set(key, String(value));
  };
  set("q", search ?? null);
  set("sort", state.sort === "default" ? null : state.sort);
  set("minPrice", state.minPrice);
  set("maxPrice", state.maxPrice);
  set("color", state.colors.join(LIST_SEPARATOR));
  set("material", state.materials.join(LIST_SEPARATOR));
  set("size", state.sizes.join(LIST_SEPARATOR));
  set("category", state.categories.join(LIST_SEPARATOR));
  set("availability", state.inStock ? "in_stock" : null);
  set("page", state.page > 1 ? state.page : null);
  const query = params.toString().replaceAll("%2C", LIST_SEPARATOR);
  return query ? `${pathname}?${query}` : pathname;
}

export function countFilters(filters: ProductFilters): number {
  return (
    filters.colors.length +
    filters.materials.length +
    filters.sizes.length +
    filters.categories.length +
    Number(filters.inStock) +
    Number(filters.minPrice !== null || filters.maxPrice !== null)
  );
}
