import type { ReactNode } from "react";
import type { CardProduct } from "@/lib/catalog/product";
import { ProductCard, ProductCardSkeleton } from "./product-card";

const CARD_SIZES =
  "(min-width: 1280px) 292px, (min-width: 1024px) 23vw, (min-width: 640px) 31vw, 45vw";

const GRID =
  "grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 md:gap-x-5 md:gap-y-8 lg:grid-cols-4";

type ProductGridProps = {
  products: CardProduct[];
  /** Something on top of each card, such as the heart on the favourites page. */
  renderOverlay?: (product: CardProduct, index: number) => ReactNode;
};

/** For light pages: the cards use the light frame. */
export function ProductGrid({ products, renderOverlay }: ProductGridProps) {
  return (
    <ul className={GRID}>
      {products.map((product, index) => (
        <li key={product.id} className="relative">
          <ProductCard product={product} sizes={CARD_SIZES} />
          {renderOverlay?.(product, index)}
        </li>
      ))}
    </ul>
  );
}

export function ProductGridSkeleton({ count }: { count: number }) {
  return (
    <div aria-hidden className={GRID}>
      {Array.from({ length: count }, (_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  );
}
