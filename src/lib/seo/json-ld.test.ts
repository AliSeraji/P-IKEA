import { describe, expect, it } from "vitest";
import type { Product } from "@/types/catalog";
import {
  breadcrumbJsonLd,
  localBusinessJsonLd,
  productJsonLd,
  serializeJsonLd,
  websiteJsonLd,
} from "./json-ld";

const product: Product = {
  id: "p-billy",
  slug: "قفسه-کتاب-billy",
  name: { fa: "قفسه کتاب BILLY", en: "BILLY Bookcase" },
  productType: { fa: "قفسه کتاب", en: "Bookcase" },
  description: { fa: "قفسه کتاب سفید", en: "White bookcase" },
  categoryId: "cat-bookcases",
  hasLight: false,
  color: { fa: "سفید", en: "White" },
  images: [
    {
      url: "/images/billy.jpg",
      alt: "قفسه کتاب BILLY سفید",
      width: 800,
      height: 800,
      background: "white",
    },
  ],
  price: { amount: 4_500_000, compareAtAmount: null },
  variants: [],
  dimensions: [],
  materials: [
    { part: null, material: { fa: "تخته فیبر", en: "Particleboard" } },
  ],
  care: [],
  notes: [],
  packages: [],
  availability: "in_stock",
  stock: 12,
  maxPerOrder: null,
  source: {
    url: "https://www.ikea.com/ae/en/p/example",
    articleNumber: "002.638.50",
    price: { amount: 295, currency: "AED" },
    importedAt: "2026-12-13T00:00:00.000Z",
  },
  seo: { title: null, description: null },
  createdAt: "2026-12-13T00:00:00.000Z",
  updatedAt: "2026-12-13T00:00:00.000Z",
};

describe("productJsonLd", () => {
  const data = productJsonLd(product, `/products/${product.slug}`);
  const parsed = JSON.parse(serializeJsonLd(data));

  it("is a schema.org Product with required fields", () => {
    expect(parsed["@context"]).toBe("https://schema.org");
    expect(parsed["@type"]).toBe("Product");
    expect(parsed.name).toBe("قفسه کتاب BILLY");
    expect(parsed.sku).toBe("002.638.50");
    expect(parsed.image).toEqual(["http://localhost:3000/images/billy.jpg"]);
    expect(parsed.brand).toEqual({ "@type": "Brand", name: "IKEA" });
    expect(parsed.color).toBe("سفید");
    expect(parsed.material).toBe("تخته فیبر");
  });

  it("emits a valid Offer in ISO 4217 currency (Rial)", () => {
    expect(parsed.offers).toMatchObject({
      "@type": "Offer",
      price: 45_000_000,
      priceCurrency: "IRR",
      availability: "https://schema.org/InStock",
    });
    expect(parsed.offers.url).toBe(
      `http://localhost:3000/products/${encodeURIComponent(product.slug)}`,
    );
  });
});

describe("other builders", () => {
  it("builds a breadcrumb list with positions and absolute URLs", () => {
    const data = breadcrumbJsonLd([
      { name: "خانه", path: "/" },
      { name: "نگهداری و نظم‌دهی", path: "/categories/storage" },
    ]);
    expect(data.itemListElement).toEqual([
      {
        "@type": "ListItem",
        position: 1,
        name: "خانه",
        item: "http://localhost:3000/",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "نگهداری و نظم‌دهی",
        item: "http://localhost:3000/categories/storage",
      },
    ]);
  });

  it("includes a SearchAction on WebSite", () => {
    expect(JSON.stringify(websiteJsonLd())).toContain("search_term_string");
  });

  it("omits unknown store details instead of emitting placeholders", () => {
    const parsed = JSON.parse(serializeJsonLd(localBusinessJsonLd()));
    expect(parsed.address.addressLocality).toBe("شیراز");
    expect(parsed.address).not.toHaveProperty("streetAddress");
    expect(parsed).not.toHaveProperty("telephone");
  });

  it("escapes < to prevent script injection", () => {
    expect(serializeJsonLd({ name: "</script>" })).not.toContain("</script>");
  });
});
