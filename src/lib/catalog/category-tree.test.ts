import { describe, expect, it } from "vitest";
import type { Category } from "@/types/catalog";
import { buildCategoryTree, categoryHref } from "./category-tree";

const category = (
  id: string,
  parentId: string | null,
  order: number,
): Category => ({
  id,
  slug: id,
  parentId,
  name: { fa: id, en: id },
  intro: null,
  image: null,
  order,
  seo: { title: null, description: null },
});

describe("buildCategoryTree", () => {
  it("nests children under parents and sorts by order", () => {
    const tree = buildCategoryTree([
      category("b", null, 1),
      category("a", null, 0),
      category("a2", "a", 1),
      category("a1", "a", 0),
    ]);
    expect(tree.map((node) => node.id)).toEqual(["a", "b"]);
    expect(tree[0].children.map((node) => node.id)).toEqual(["a1", "a2"]);
  });

  it("treats categories with a missing parent as roots", () => {
    expect(
      buildCategoryTree([category("x", "missing", 0)]).map((n) => n.id),
    ).toEqual(["x"]);
  });
});

describe("categoryHref", () => {
  it("encodes Persian slugs", () => {
    expect(categoryHref({ slug: "مبلمان" })).toBe(
      `/categories/${encodeURIComponent("مبلمان")}`,
    );
  });
});
