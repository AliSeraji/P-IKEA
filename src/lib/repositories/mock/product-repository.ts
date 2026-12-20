import products from "@/mocks/products.json";
import type { Availability, Product } from "@/types/catalog";
import type { ProductRepository } from "../types";

const AVAILABILITY: readonly Availability[] = [
  "in_stock",
  "low_stock",
  "out_of_stock",
];

function toAvailability(value: string): Availability {
  const match = AVAILABILITY.find((availability) => availability === value);
  if (!match) throw new Error(`Unknown availability in product mocks: ${value}`);
  return match;
}

const fixtures: Product[] = products.map((product) => ({
  ...product,
  availability: toAvailability(product.availability),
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
