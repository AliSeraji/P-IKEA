import { sortCategories } from "@/lib/catalog/category";
import {
  buildFacets,
  compareProducts,
  type FilterableProduct,
  matchesFilters,
  toFilterable,
} from "@/lib/catalog/facets";
import {
  buildSearchIndex,
  scoreSearch,
  type SearchIndex,
  searchTokens,
} from "@/lib/catalog/search";
import categories from "@/mocks/categories.json";
import products from "@/mocks/products.json";
import {
  MEASUREMENT_UNITS,
  PHOTO_BACKGROUNDS,
  type Availability,
  type ImageAsset,
  type Product,
} from "@/types/catalog";
import type { ProductQuery, ProductRepository } from "../types";

const AVAILABILITY: readonly Availability[] = [
  "in_stock",
  "low_stock",
  "out_of_stock",
];

/** JSON imports type these fields as plain strings. */
function oneOf<T extends string>(options: readonly T[], value: string): T {
  const match = options.find((option) => option === value);
  if (!match) throw new Error(`Unexpected value in product mocks: ${value}`);
  return match;
}

function toImage(
  image: Omit<ImageAsset, "background"> & { background: string },
): ImageAsset {
  return { ...image, background: oneOf(PHOTO_BACKGROUNDS, image.background) };
}

const fixtures: Product[] = products.map((product) => ({
  ...product,
  availability: oneOf(AVAILABILITY, product.availability),
  images: product.images.map(toImage),
  variants: product.variants.map((variant) => ({
    ...variant,
    images: variant.images.map(toImage),
  })),
  dimensions: product.dimensions.map((dimension) => ({
    ...dimension,
    unit: oneOf(MEASUREMENT_UNITS, dimension.unit),
  })),
}));

type Entry = {
  product: Product;
  filterable: FilterableProduct;
  index: SearchIndex;
};

const entries: Entry[] = fixtures.map((product) => {
  const category = categories.find(({ id }) => id === product.categoryId);
  return {
    product,
    filterable: toFilterable(product, category?.slug ?? null),
    index: buildSearchIndex(product, category?.name ?? null),
  };
});

const categoryOptions = sortCategories(categories).map(({ slug, name }) => ({
  value: slug,
  label: name.fa,
}));

/** The products of a category or a search, before any filter. */
function findEntries({
  categoryIds,
  search,
}: Pick<ProductQuery, "categoryIds" | "search">): Entry[] {
  const inCategories = categoryIds?.length
    ? entries.filter(({ product }) => categoryIds.includes(product.categoryId))
    : entries;
  if (search === undefined) return inCategories;

  const tokens = searchTokens(search);
  if (!tokens) return [];
  if (tokens.length === 0) return inCategories;
  return inCategories
    .map((entry) => ({ entry, score: scoreSearch(entry.index, tokens) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ entry }) => entry);
}

export const mockProductRepository: ProductRepository = {
  async list({ filters, sort = "default", page, pageSize, ...scope }) {
    const matches = findEntries(scope)
      .filter(
        ({ filterable }) => !filters || matchesFilters(filterable, filters),
      )
      .map(({ product }) => product);
    const compare = compareProducts(sort);
    if (compare) matches.sort(compare);
    const start = (page - 1) * pageSize;
    return {
      items: matches.slice(start, start + pageSize),
      total: matches.length,
      page,
      pageSize,
    };
  },
  async facets({ filters, ...scope }) {
    return buildFacets(
      findEntries(scope).map(({ filterable }) => filterable),
      filters,
      categoryOptions,
    );
  },
  async findBySlug(slug) {
    return fixtures.find((product) => product.slug === slug) ?? null;
  },
  async findByIds(ids) {
    return fixtures.filter((product) => ids.includes(product.id));
  },
};
