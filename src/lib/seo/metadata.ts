import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/config";

export const titles = {
  home: () =>
    `خرید ایکیا در شیراز | لوازم خانگی و مبلمان – ${SITE_CONFIG.name}`,
  category: (category: string) =>
    `خرید ${category} ایکیا در شیراز | قیمت و مشخصات – ${SITE_CONFIG.name}`,
  product: (product: string) =>
    `${product} ایکیا – خرید در شیراز | ${SITE_CONFIG.name}`,
  page: (title: string) => `${title} | ${SITE_CONFIG.name}`,
};

type OgImage = {
  url: string;
  width?: number;
  height?: number;
  alt?: string;
};

type BuildMetadataInput = {
  title: string;
  description: string;
  /** Path relative to the site root, e.g. "/categories/مبلمان". Used as the canonical URL. */
  path: string;
  images?: OgImage[];
  noindex?: boolean;
  type?: "website" | "article";
};

export function buildMetadata({
  title,
  description,
  path,
  images,
  noindex = false,
  type = "website",
}: BuildMetadataInput): Metadata {
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      locale: SITE_CONFIG.locale,
      siteName: SITE_CONFIG.name,
      url: path,
      title,
      description,
      ...(images && { images }),
    },
    twitter: {
      card: images?.length ? "summary_large_image" : "summary",
      title,
      description,
      ...(images && { images: images.map((image) => image.url) }),
    },
    ...(noindex && { robots: { index: false, follow: false } }),
  };
}

export function absoluteUrl(path: string): string {
  return new URL(path, `${SITE_CONFIG.url}/`).toString();
}
