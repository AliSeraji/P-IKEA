import type { MetadataRoute } from "next";
import { categoryHref } from "@/lib/catalog/category";
import { getCategories } from "@/lib/data/categories";
import { absoluteUrl } from "@/lib/seo/metadata";

/**
 * Only routes that exist are listed. Product entries are added with their pages in
 * Phase 3 (split with generateSitemaps above 50,000 URLs).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const categories = await getCategories();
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
  ];
}
