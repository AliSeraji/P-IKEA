import "server-only";
import { mockCategoryRepository } from "./mock/category-repository";
import type { CategoryRepository } from "./types";

export const categoryRepository: CategoryRepository = mockCategoryRepository;
