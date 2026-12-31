import type { NextRequest } from "next/server";
import { toCardProduct } from "@/lib/catalog/product";
import { productsResponse } from "@/lib/data/products-response";

/** The favourites of a browser. */
export function GET(request: NextRequest) {
  return productsResponse(request, toCardProduct);
}
