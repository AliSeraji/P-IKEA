import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo/metadata";

/**
 * Only routes that exist are listed. Category and product entries are added with their
 * pages in Phase 3 (split with generateSitemaps above 50,000 URLs).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return [{ url: absoluteUrl("/"), changeFrequency: "daily", priority: 1 }];
}
