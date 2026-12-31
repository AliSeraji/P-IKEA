import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { ProductFacets } from "@/lib/catalog/facets";
import type { ListState } from "@/lib/catalog/search-params";
import { productRepository } from "@/lib/repositories";
import type { Page, ProductQuery } from "@/lib/repositories/types";
import type { Product } from "@/types/catalog";

export const PRODUCTS_CACHE_TAG = "products";

const FEATURED_COUNT = 12;
const RELATED_COUNT = 8;
const LISTING_PAGE_SIZE = 24;

export async function getFeaturedProducts() {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_CACHE_TAG);
  const { items } = await productRepository.list({
    page: 1,
    pageSize: FEATURED_COUNT,
  });
  return items;
}

export async function getCategoryProducts(
  categoryId: string,
  { page, pageSize }: { page: number; pageSize: number },
) {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_CACHE_TAG);
  return productRepository.list({ categoryIds: [categoryId], page, pageSize });
}

export type ProductListing = Page<Product> & { facets: ProductFacets };

async function loadListing(
  scope: Pick<ProductQuery, "categoryIds" | "search">,
  { sort, page, ...filters }: ListState,
): Promise<ProductListing> {
  const load = (pageNumber: number) =>
    productRepository.list({
      ...scope,
      filters,
      sort,
      page: pageNumber,
      pageSize: LISTING_PAGE_SIZE,
    });
  const [products, facets] = await Promise.all([
    load(page),
    productRepository.facets({ ...scope, filters }),
  ]);
  const lastPage = Math.max(1, Math.ceil(products.total / LISTING_PAGE_SIZE));
  return { ...(page > lastPage ? await load(lastPage) : products), facets };
}

/** A page of a category with its filters. A page that doesn't exist becomes the last one. */
export async function getCategoryListing(categoryId: string, state: ListState) {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_CACHE_TAG);
  return loadListing({ categoryIds: [categoryId] }, state);
}

/** Not cached: people type anything, and every text would be a new cache entry. */
export async function getSearchListing(search: string, state: ListState) {
  return loadListing({ search }, state);
}

export async function getSearchSuggestions(search: string, count: number) {
  return productRepository.list({ search, page: 1, pageSize: count });
}

/** Not cached: every visitor asks for another set. */
export async function getProductsByIds(ids: string[]) {
  return productRepository.findByIds(ids);
}

export async function getProductSlugs() {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_CACHE_TAG);
  const { items } = await productRepository.list({
    page: 1,
    pageSize: Number.MAX_SAFE_INTEGER,
  });
  return items.map(({ slug, updatedAt }) => ({ slug, updatedAt }));
}

export async function getProductBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_CACHE_TAG);
  return productRepository.findBySlug(slug);
}

/** Other products of the same category. */
export async function getRelatedProducts(
  categoryId: string,
  productId: string,
) {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_CACHE_TAG);
  const { items } = await productRepository.list({
    categoryIds: [categoryId],
    page: 1,
    pageSize: RELATED_COUNT + 1,
  });
  return items.filter(({ id }) => id !== productId).slice(0, RELATED_COUNT);
}
