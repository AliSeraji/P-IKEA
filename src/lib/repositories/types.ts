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
  search?: string;
  page: number;
  pageSize: number;
};

export interface ProductRepository {
  list(query: ProductQuery): Promise<Page<Product>>;
  findBySlug(slug: string): Promise<Product | null>;
  findByIds(ids: string[]): Promise<Product[]>;
}
