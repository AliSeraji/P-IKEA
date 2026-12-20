import Image from "next/image";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { productHref } from "@/lib/catalog/product";
import { formatTomanParts } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/catalog";
import { AddToCartButton } from "./add-to-cart-button";
import { LightSwitch } from "./light-switch";

type ProductCardProps = {
  product: Product;
  /** Rendered width of the photo; match the list/grid item widths. */
  sizes?: string;
  className?: string;
};

// Proportions follow the 400×460 Figma frame; `cqw` units scale them with the card width.
export function ProductCard({
  product,
  sizes = "(min-width: 768px) 320px, 256px",
  className,
}: ProductCardProps) {
  const image = product.images[0];
  const price = formatTomanParts(product.price.amount);
  const name = product.name.fa;

  return (
    <article className={cn("group/card @container", className)}>
      <Link
        href={productHref(product)}
        className="relative block aspect-square rounded-t-xs border-[0.5px] border-glass-border bg-linear-to-b from-product-frame-from to-product-frame-to p-[2cqw] outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="sr-only">{name}</span>
        <span className="relative block size-full overflow-hidden rounded-xs">
          {image && (
            <Image
              src={image.url}
              alt={image.alt}
              fill
              sizes={sizes}
              placeholder={image.blurDataUrl ? "blur" : "empty"}
              blurDataURL={image.blurDataUrl}
              className="object-cover"
            />
          )}
          <span
            aria-hidden
            className="absolute inset-0 bg-product-dim transition-opacity duration-150 ease-out group-has-[[data-light=on]]/card:opacity-0 motion-reduce:transition-none"
          />
        </span>

        <span className="absolute end-0 top-0 h-[6cqw] w-[15cqw] rounded-se-xs rounded-es-xs border-[0.6px] border-glass-border bg-glass-chip backdrop-blur-[6px]">
          <Image
            src="/product-card/brand-ikea.svg"
            alt="IKEA"
            width={60}
            height={24}
            className="absolute inset-0 size-full"
          />
        </span>

        <span className="absolute end-[3cqw] bottom-0 flex h-[15cqw] w-[35cqw] flex-col items-center justify-center rounded-t-xs border-[0.6px] border-glass-border bg-glass-price leading-normal text-white backdrop-blur-[7px]">
          <span className="text-[clamp(0.875rem,5cqw,1.25rem)]">
            {price.value}
          </span>
          <span className="text-[clamp(0.6875rem,3.5cqw,0.875rem)] font-extralight">
            {price.unit}
          </span>
        </span>
      </Link>

      <div className="flex items-start justify-between pe-[3cqw]">
        <LightSwitch />
        <AddToCartButton
          productId={product.id}
          variantId={product.variants[0]?.id ?? null}
          productName={name}
          disabled={product.availability === "out_of_stock"}
        />
      </div>
    </article>
  );
}

export function ProductCardSkeleton({ className }: { className?: string }) {
  return (
    <Skeleton className={cn("aspect-[400/460] w-full rounded-xs", className)} />
  );
}
