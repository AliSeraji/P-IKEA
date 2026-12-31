import type { MetadataRoute } from "next";
import { LIST_VARIANT_PARAMS } from "@/lib/catalog/search-params";
import { absoluteUrl } from "@/lib/seo/metadata";

const PRIVATE_PATHS = [
  "/auth",
  "/account",
  "/cart",
  "/favorites",
  "/checkout",
  "/admin",
  "/api/",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        ...PRIVATE_PATHS,
        ...LIST_VARIANT_PARAMS.flatMap((param) => [
          `/*?${param}=`,
          `/*&${param}=`,
        ]),
      ],
    },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
