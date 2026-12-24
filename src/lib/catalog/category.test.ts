import { describe, expect, it } from "vitest";
import type { Category } from "@/types/catalog";
import { categoryHref, decodeSlug, sortCategories } from "./category";

const category = (id: string, order: number): Category => ({
  id,
  slug: id,
  name: { fa: id, en: id },
  intro: null,
  image: null,
  order,
  seo: { title: null, description: null },
});

describe("sortCategories", () => {
  it("sorts by order without changing the input", () => {
    const input = [category("b", 1), category("a", 0)];
    expect(sortCategories(input).map((item) => item.id)).toEqual(["a", "b"]);
    expect(input.map((item) => item.id)).toEqual(["b", "a"]);
  });
});

describe("category slugs in URLs", () => {
  it("encodes Persian slugs and decodes them back", () => {
    const slug = "نگهداری-و-نظم‌دهی";
    const href = categoryHref({ slug });
    expect(href).toBe(`/categories/${encodeURIComponent(slug)}`);
    expect(decodeSlug(href.replace("/categories/", ""))).toBe(slug);
  });

  it("returns null for malformed encoding", () => {
    expect(decodeSlug("%E0%A4%A")).toBeNull();
  });
});
