import "server-only";
import type { NextRequest } from "next/server";
import {
  MAX_PRODUCT_IDS,
  type ProductsResponse,
} from "@/lib/catalog/products-api";
import type { Product } from "@/types/catalog";
import { getProductsByIds } from "./products";

/** Answers `?ids=a,b` in the shape that the list needs. Ids that don't exist (any more) are left out. */
export async function productsResponse<T>(
  request: NextRequest,
  toShape: (product: Product) => T,
) {
  const ids = (request.nextUrl.searchParams.get("ids") ?? "")
    .split(",")
    .filter(Boolean)
    .slice(0, MAX_PRODUCT_IDS);
  const products = ids.length > 0 ? await getProductsByIds(ids) : [];

  const body: ProductsResponse<T> = { products: products.map(toShape) };
  return Response.json(body, {
    headers: { "Cache-Control": "private, max-age=60" },
  });
}
