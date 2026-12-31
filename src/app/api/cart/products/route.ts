import type { NextRequest } from "next/server";
import { toCartProduct } from "@/lib/cart/items";
import { productsResponse } from "@/lib/data/products-response";

/** The products in the cart of a browser, with today's prices and stock. */
export function GET(request: NextRequest) {
  return productsResponse(request, toCartProduct);
}
