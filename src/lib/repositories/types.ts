import type {
  ProductFacets,
  ProductFilters,
  ProductSort,
} from "@/lib/catalog/facets";
import type { Category, Product } from "@/types/catalog";

export type Page<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
};

export interface CategoryRepository {
  list(): Promise<Category[]>;
  findBySlug(slug: string): Promise<Category | null>;
}

export type ProductQuery = {
  categoryIds?: string[];
  /** Free text. Best matches come first, unless `sort` says otherwise. */
  search?: string;
  filters?: ProductFilters;
  sort?: ProductSort;
  page: number;
  pageSize: number;
};

export type FacetQuery = Pick<ProductQuery, "categoryIds" | "search"> & {
  filters: ProductFilters;
};

export interface ProductRepository {
  list(query: ProductQuery): Promise<Page<Product>>;
  /** The filter choices for a list, with counts. */
  facets(query: FacetQuery): Promise<ProductFacets>;
  findBySlug(slug: string): Promise<Product | null>;
  findByIds(ids: string[]): Promise<Product[]>;
}
