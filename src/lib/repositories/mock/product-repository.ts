import products from "@/mocks/products.json";
import {
  MEASUREMENT_UNITS,
  PHOTO_BACKGROUNDS,
  type Availability,
  type ImageAsset,
  type Product,
} from "@/types/catalog";
import type { ProductRepository } from "../types";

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

function matchesSearch(product: Product, search: string) {
  const needle = search.trim().toLowerCase();
  return (
    product.name.fa.includes(needle) ||
    product.name.en.toLowerCase().includes(needle)
  );
}

export const mockProductRepository: ProductRepository = {
  async list({ categoryIds, search, page, pageSize }) {
    const matches = fixtures.filter(
      (product) =>
        (!categoryIds?.length || categoryIds.includes(product.categoryId)) &&
        (!search || matchesSearch(product, search)),
    );
    const start = (page - 1) * pageSize;
    return {
      items: matches.slice(start, start + pageSize),
      total: matches.length,
      page,
      pageSize,
    };
  },
  async findBySlug(slug) {
    return fixtures.find((product) => product.slug === slug) ?? null;
  },
  async findByIds(ids) {
    return fixtures.filter((product) => ids.includes(product.id));
  },
};
