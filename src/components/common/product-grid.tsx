import type { Product } from "@/types/catalog";
import { ProductCard } from "./product-card";

const CARD_SIZES =
  "(min-width: 1280px) 292px, (min-width: 1024px) 23vw, (min-width: 640px) 31vw, 45vw";

/** For light pages: the cards use the light frame. */
export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 md:gap-x-5 md:gap-y-8 lg:grid-cols-4">
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} sizes={CARD_SIZES} />
        </li>
      ))}
    </ul>
  );
}
