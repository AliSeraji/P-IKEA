import type { NextRequest } from "next/server";
import type { SearchSuggestions } from "@/features/search/suggestions";
import { toNavCategories } from "@/components/layout/nav-types";
import { productHref } from "@/lib/catalog/product";
import { parseSearchQuery } from "@/lib/catalog/search-params";
import { findCategoriesByName } from "@/lib/data/categories";
import { getSearchSuggestions } from "@/lib/data/products";

const PRODUCT_COUNT = 5;
const CATEGORY_COUNT = 2;

export async function GET(request: NextRequest) {
  const search = parseSearchQuery({
    q: request.nextUrl.searchParams.get("q") ?? undefined,
  });
  const [categories, { items, total }] = await Promise.all([
    findCategoriesByName(search),
    getSearchSuggestions(search, PRODUCT_COUNT),
  ]);

  const suggestions: SearchSuggestions = {
    categories: toNavCategories(categories.slice(0, CATEGORY_COUNT)),
    products: items.map((product) => ({
      id: product.id,
      name: product.name.fa,
      href: productHref(product),
      price: product.price.amount,
      isSoldOut: product.availability === "out_of_stock",
      image: product.images[0] ?? null,
    })),
    total,
  };
  return Response.json(suggestions, {
    headers: { "Cache-Control": "public, max-age=60, s-maxage=600" },
  });
}
