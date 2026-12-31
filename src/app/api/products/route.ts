import type { NextRequest } from "next/server";
import {
  FAVORITES_PART_SIZE,
  type ProductsResponse,
} from "@/features/favorites/favorites";
import { toCardProduct } from "@/lib/catalog/product";
import { getProductsByIds } from "@/lib/data/products";

/** The products a browser has saved. Ids that don't exist (any more) are left out. */
export async function GET(request: NextRequest) {
  const ids = (request.nextUrl.searchParams.get("ids") ?? "")
    .split(",")
    .filter(Boolean)
    .slice(0, FAVORITES_PART_SIZE);
  const products = ids.length > 0 ? await getProductsByIds(ids) : [];

  const body: ProductsResponse = { products: products.map(toCardProduct) };
  return Response.json(body, {
    headers: { "Cache-Control": "private, max-age=60" },
  });
}
