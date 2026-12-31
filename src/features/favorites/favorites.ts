import type { CardProduct } from "@/lib/catalog/product";

export const FAVORITES_PATH = "/favorites";
export const FAVORITES_LABEL = "علاقه‌مندی‌ها";

export const PRODUCTS_ENDPOINT = "/api/products";
/** Favourites are loaded and shown in parts of this size. */
export const FAVORITES_PART_SIZE = 24;

export type ProductsResponse = { products: CardProduct[] };
