import type { MetadataRoute } from "next";
import { categoryHref } from "@/lib/catalog/category";
import { productHref } from "@/lib/catalog/product";
import { getCategories } from "@/lib/data/categories";
import { getProductSlugs } from "@/lib/data/products";
import { absoluteUrl } from "@/lib/seo/metadata";

/**
 * Only routes that exist are listed. Split with generateSitemaps above 50,000 URLs.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products] = await Promise.all([
    getCategories(),
    getProductSlugs(),
  ]);
  return [
    { url: absoluteUrl("/"), changeFrequency: "daily", priority: 1 },
    {
      url: absoluteUrl("/categories"),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...categories.map((category) => ({
      url: absoluteUrl(categoryHref(category)),
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...products.map((product) => ({
      url: absoluteUrl(productHref(product)),
      lastModified: product.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
