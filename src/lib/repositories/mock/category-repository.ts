import categories from "@/mocks/categories.json";
import type { Category } from "@/types/catalog";
import type { CategoryRepository } from "../types";

const fixtures: Category[] = categories;

export const mockCategoryRepository: CategoryRepository = {
  async list() {
    return fixtures;
  },
  async findBySlug(slug) {
    return fixtures.find((category) => category.slug === slug) ?? null;
  },
};
