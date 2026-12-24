import { describe, expect, it } from "vitest";
import categories from "./categories.json";
import products from "./products.json";

describe("mock catalog", () => {
  it("has products in every category and no product outside them", () => {
    const used = new Set(products.map((product) => product.categoryId));
    expect([...used].sort()).toEqual(categories.map(({ id }) => id).sort());
  });

  it("marks exactly the lighting products as having a light", () => {
    for (const { categoryId, hasLight } of products) {
      expect(hasLight).toBe(categoryId === "cat-lighting");
    }
  });

  it("has unique product ids and slugs", () => {
    expect(new Set(products.map(({ id }) => id)).size).toBe(products.length);
    expect(new Set(products.map(({ slug }) => slug)).size).toBe(
      products.length,
    );
  });
});
