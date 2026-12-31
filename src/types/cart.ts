export type CartLine = {
  productId: string;
  variantId: string | null;
  quantity: number;
};

/** What makes a line unique in the cart. */
export type CartLineKey = Omit<CartLine, "quantity">;
