import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { MEASUREMENT_UNITS } from "@/types/catalog";
import categories from "./categories.json";
import products from "./products.json";

const imported = products.filter(({ source }) => source !== null);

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

describe("products taken from IKEA", () => {
  it("are four per category and come first in each category", () => {
    for (const { id } of categories) {
      const inCategory = products.filter((p) => p.categoryId === id);
      const sources = inCategory.map(({ source }) => source !== null);
      expect(sources.slice(0, 4)).toEqual([true, true, true, true]);
      expect(sources.slice(4)).not.toContain(true);
    }
  });

  it("have their own photos, stored in public/", () => {
    for (const { id, images } of imported) {
      expect(images.length, id).toBeGreaterThanOrEqual(3);
      for (const image of images) {
        expect(image.url).toMatch(/^\/mocks\/products\/ikea\//);
        expect(existsSync(join("public", image.url)), image.url).toBe(true);
        expect(image.alt, image.url).toMatch(/[آ-ی]/);
      }
    }
    const urls = imported.flatMap(({ images }) => images.map((i) => i.url));
    expect(new Set(urls).size).toBe(urls.length);
  });

  it("have complete specs", () => {
    const units: readonly string[] = MEASUREMENT_UNITS;
    for (const product of imported) {
      const { id, dimensions, notes } = product;
      expect(product.color, id).not.toBeNull();
      expect(product.materials.length, id).toBeGreaterThan(0);
      expect(product.care.length, id).toBeGreaterThan(0);
      expect(product.packages.length, id).toBeGreaterThan(0);
      expect(dimensions.length + notes.length, id).toBeGreaterThan(0);
      for (const { value, unit } of dimensions) {
        expect(value, id).toBeGreaterThan(0);
        expect(units).toContain(unit);
      }
      expect(product.source?.articleNumber).toMatch(/^\d{3}\.\d{3}\.\d{2}$/);
      expect(product.source?.url).toMatch(
        /^https:\/\/www\.ikea\.com\/ae\/en\/p\//,
      );
    }
  });
});
