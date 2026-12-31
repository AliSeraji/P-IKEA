import type { MetadataRoute } from "next";
import { LIST_VARIANT_PARAMS } from "@/lib/catalog/search-params";
import { env } from "@/lib/env";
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
  // A demo must not be found in Google before the shop opens.
  if (env.DEMO_MODE) return { rules: { userAgent: "*", disallow: "/" } };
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
