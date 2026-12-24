import "server-only";
import { mockCategoryRepository } from "./mock/category-repository";
import { mockProductRepository } from "./mock/product-repository";
import type { CategoryRepository, ProductRepository } from "./types";

export const categoryRepository: CategoryRepository = mockCategoryRepository;
export const productRepository: ProductRepository = mockProductRepository;
