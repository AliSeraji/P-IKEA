import type { Product } from "@/types/catalog";

type Group<T extends string> = { value: T; label: string };

/** IKEA has hundreds of colour names; people filter by these. `match` reads the English name. */
const COLORS = [
  { value: "white", label: "سفید", swatch: "#ffffff", match: /white/i },
  { value: "black", label: "مشکی", swatch: "#1b1b1b", match: /black/i },
  {
    value: "grey",
    label: "خاکستری",
    swatch: "#8d9296",
    match: /gr[ea]y|anthracite/i,
  },
  { value: "beige", label: "بژ", swatch: "#dccdb4", match: /beige|cream/i },
  { value: "brown", label: "قهوه‌ای", swatch: "#6f4a32", match: /brown/i },
  {
    value: "wood",
    label: "چوبی",
    swatch: "#c79a63",
    match: /bamboo|birch|oak|pine|beech|walnut|ash\b|wood/i,
  },
  {
    value: "silver",
    label: "استیل و نقره‌ای",
    swatch: "#c3c7cb",
    match: /steel|silver|chrome|alumin/i,
  },
  { value: "gold", label: "طلایی", swatch: "#c9a24b", match: /gold|brass/i },
  { value: "red", label: "قرمز", swatch: "#b3261e", match: /\bred\b/i },
  { value: "orange", label: "نارنجی", swatch: "#e07b26", match: /orange/i },
  { value: "yellow", label: "زرد", swatch: "#f0c93a", match: /yellow/i },
  { value: "green", label: "سبز", swatch: "#4d7a55", match: /green/i },
  {
    value: "blue",
    label: "آبی",
    swatch: "#3f6695",
    match: /blue|turquoise/i,
  },
  {
    value: "pink",
    label: "صورتی و بنفش",
    swatch: "#d59ab0",
    match: /pink|purple|lilac/i,
  },
] as const satisfies (Group<string> & { swatch: string; match: RegExp })[];

export type ColorGroup = (typeof COLORS)[number]["value"];
export const COLOR_GROUPS = COLORS.map(({ value }) => value);

/** `match` reads the main part of the English text: "Steel" in "Steel, Powder coating". */
const MATERIALS = [
  {
    value: "wood",
    label: "چوب",
    match:
      /wood|board|plywood|veneer|pine|birch|beech|oak|bamboo|willow|rattan/i,
  },
  { value: "metal", label: "فلز", match: /steel|alumin|iron|brass|zinc/i },
  {
    value: "fabric",
    label: "پارچه و الیاف",
    match: /^\d+% (?!.*(?:rubber|glue))|cotton|linen|wool|polyester|jute/i,
  },
  { value: "glass", label: "شیشه", match: /glass/i },
  {
    value: "ceramic",
    label: "سرامیک و سفال",
    match: /stoneware|ceramic|porcelain|earthenware/i,
  },
  { value: "plastic", label: "پلاستیک", match: /plastic/i },
  { value: "leather", label: "چرم", match: /leather/i },
] as const satisfies (Group<string> & { match: RegExp })[];

/** A plastic clip doesn't make an armchair plastic. */
const MINOR_PARTS =
  /^(?:clip|fitting|ribbon|cord|weight|feet|leather parts|ceiling cup|inner|lining|backing)/i;

export type MaterialGroup = (typeof MATERIALS)[number]["value"];
export const MATERIAL_GROUPS = MATERIALS.map(({ value }) => value);

/** The longest side in cm: more than `above`, up to `upTo`. */
const SIZES = [
  { value: "50", label: "تا ۵۰ سانتی‌متر", above: 0, upTo: 50 },
  { value: "100", label: "۵۰ تا ۱۰۰ سانتی‌متر", above: 50, upTo: 100 },
  { value: "150", label: "۱۰۰ تا ۱۵۰ سانتی‌متر", above: 100, upTo: 150 },
  { value: "200", label: "۱۵۰ تا ۲۰۰ سانتی‌متر", above: 150, upTo: 200 },
  {
    value: "over-200",
    label: "بیشتر از ۲۰۰ سانتی‌متر",
    above: 200,
    upTo: Infinity,
  },
] as const satisfies (Group<string> & { above: number; upTo: number })[];

export type SizeGroup = (typeof SIZES)[number]["value"];
export const SIZE_GROUPS = SIZES.map(({ value }) => value);

/** Not the cable, the seat or the inside of a drawer. */
const OUTER_SIDES = new Set(["Width", "Height", "Depth", "Length", "Diameter"]);
const CM_PER_UNIT: Partial<Record<string, number>> = { mm: 0.1, cm: 1, m: 100 };

export const PRODUCT_SORTS = [
  "default",
  "newest",
  "price-asc",
  "price-desc",
] as const;
export type ProductSort = (typeof PRODUCT_SORTS)[number];

export type ProductFilters = {
  minPrice: number | null;
  maxPrice: number | null;
  colors: ColorGroup[];
  materials: MaterialGroup[];
  sizes: SizeGroup[];
  /** Slugs. Only used where products of several categories are listed. */
  categories: string[];
  inStock: boolean;
};

export type FacetOption = {
  value: string;
  label: string;
  /** Products left when this is chosen together with the filters of the other groups. */
  count: number;
  swatch?: string;
};

export type ProductFacets = {
  price: { min: number; max: number } | null;
  colors: FacetOption[];
  materials: FacetOption[];
  sizes: FacetOption[];
  categories: FacetOption[];
  inStock: number;
};

/** What the filters look at, worked out once per product. */
export type FilterableProduct = {
  price: number;
  colors: string[];
  materials: string[];
  sizes: string[];
  categories: string[];
  inStock: boolean;
};

export function toFilterable(
  product: Pick<
    Product,
    "price" | "color" | "variants" | "materials" | "dimensions" | "availability"
  >,
  categorySlug: string | null,
): FilterableProduct {
  const colorNames = [
    product.color,
    ...product.variants.map(({ color }) => color),
  ].flatMap((color) => (color ? [color.en] : []));
  const mainMaterials = product.materials
    .filter(({ part }) => !part || !MINOR_PARTS.test(part.en))
    .map(({ material }) => material.en.split(", ")[0]);
  const longestSide = Math.max(
    0,
    ...product.dimensions
      .filter(({ label }) => OUTER_SIDES.has(label.en))
      .map(({ value, unit }) => value * (CM_PER_UNIT[unit] ?? 0)),
  );

  return {
    price: product.price.amount,
    colors: COLORS.filter(({ match }) =>
      colorNames.some((name) => match.test(name)),
    ).map(({ value }) => value),
    materials: MATERIALS.filter(({ match }) =>
      mainMaterials.some((name) => match.test(name)),
    ).map(({ value }) => value),
    sizes: SIZES.filter(
      ({ above, upTo }) => longestSide > above && longestSide <= upTo,
    ).map(({ value }) => value),
    categories: categorySlug ? [categorySlug] : [],
    inStock: product.availability !== "out_of_stock",
  };
}

const LIST_FACETS = ["colors", "materials", "sizes", "categories"] as const;
export type ListFacet = (typeof LIST_FACETS)[number];
type FilterGroup = ListFacet | "price" | "inStock";

export function matchesFilters(
  product: FilterableProduct,
  filters: ProductFilters,
  except?: FilterGroup,
): boolean {
  if (except !== "inStock" && filters.inStock && !product.inStock) return false;
  if (except !== "price") {
    if (filters.minPrice !== null && product.price < filters.minPrice)
      return false;
    if (filters.maxPrice !== null && product.price > filters.maxPrice)
      return false;
  }
  return LIST_FACETS.every((facet) => {
    const chosen: string[] = filters[facet];
    return (
      facet === except ||
      chosen.length === 0 ||
      product[facet].some((value) => chosen.includes(value))
    );
  });
}

/** The choices to show for a list, and how many products each one would leave. */
export function buildFacets(
  products: FilterableProduct[],
  filters: ProductFilters,
  categories: { value: string; label: string }[],
): ProductFacets {
  const options = (
    facet: ListFacet,
    groups: readonly { value: string; label: string; swatch?: string }[],
  ): FacetOption[] => {
    const chosen: string[] = filters[facet];
    const others = products.filter((product) =>
      matchesFilters(product, filters, facet),
    );
    return groups
      .filter(
        ({ value }) =>
          chosen.includes(value) ||
          products.some((product) => product[facet].includes(value)),
      )
      .map(({ value, label, swatch }) => ({
        value,
        label,
        ...(swatch && { swatch }),
        count: others.filter((product) => product[facet].includes(value))
          .length,
      }));
  };
  const prices = products.map(({ price }) => price);

  return {
    price:
      prices.length > 0
        ? { min: Math.min(...prices), max: Math.max(...prices) }
        : null,
    colors: options("colors", COLORS),
    materials: options("materials", MATERIALS),
    sizes: options("sizes", SIZES),
    categories: options("categories", categories),
    inStock: products.filter(
      (product) =>
        product.inStock && matchesFilters(product, filters, "inStock"),
    ).length,
  };
}

export function compareProducts(
  sort: ProductSort,
): ((a: Product, b: Product) => number) | null {
  switch (sort) {
    case "newest":
      return (a, b) => b.createdAt.localeCompare(a.createdAt);
    case "price-asc":
      return (a, b) => a.price.amount - b.price.amount;
    case "price-desc":
      return (a, b) => b.price.amount - a.price.amount;
    case "default":
      return null;
  }
}
