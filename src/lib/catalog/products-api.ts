/** Products by id, for lists that only the browser knows: the favourites and the cart. */
export const PRODUCTS_ENDPOINT = "/api/products";
export const CART_PRODUCTS_ENDPOINT = "/api/cart/products";

export const MAX_PRODUCT_IDS = 24;

export type ProductsResponse<T> = { products: T[] };
