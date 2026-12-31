import Image from "next/image";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import {
  type CardProduct,
  orderLimit,
  productHref,
} from "@/lib/catalog/product";
import { formatTomanParts } from "@/lib/format";
import { cn } from "@/lib/utils";
import { CartStepper } from "./cart-stepper";
import { LightSwitch } from "./light-switch";

type ProductCardProps = {
  product: CardProduct;
  /** Rendered width of the photo; match the list/grid item widths. */
  sizes?: string;
  className?: string;
};

// Sizes are the px values of the Figma cards (`2006:51` on dark, `2012:144` on light; the tokens in
// globals.css hold what differs) from 292 px wide up; `cqw` units shrink
// them with narrower cards, and the outer `max()` keeps text readable and controls 44 px on phones.
// The price, stepper and switch share `--tab-w` / `--tab-h`.
const TAB_SIZE =
  "[--tab-h:max(44px,min(60px,20.5cqw))] [--tab-w:max(min(88px,62cqw),min(140px,47.95cqw))]";
const LABEL_SIZE =
  "h-[max(16px,min(24px,8.2cqw))] w-[max(40px,min(60px,20.5cqw))]";

export function ProductCard({
  product,
  sizes = "(min-width: 1024px) 288px, (min-width: 640px) 224px, 42vw",
  className,
}: ProductCardProps) {
  const image = product.images[0];
  const price = formatTomanParts(product.price.amount);
  const name = product.name.fa;
  const { hasLight } = product;

  return (
    <article
      className={cn("group/card @container relative", TAB_SIZE, className)}
    >
      <Link
        href={productHref(product)}
        className={cn(
          "relative block aspect-square rounded-(--product-radius) bg-product-frame p-(--product-frame-width) outline-none focus-visible:ring-2 focus-visible:ring-ring",
          // The light switch hangs from this corner.
          hasLight && "rounded-es-none",
        )}
      >
        <span className="sr-only">{name}</span>
        <span
          className={cn(
            "relative block size-full overflow-hidden rounded-(--product-photo-radius)",
            hasLight && "rounded-es-none",
            // White behind a photo that fills the card would show as a hairline around it.
            (!image || image.background === "white") && "bg-white",
          )}
        >
          {image && (
            <span
              className={cn(
                "absolute",
                image.background === "white" ? "inset-[12px]" : "inset-0",
              )}
            >
              <Image
                src={image.url}
                alt={image.alt}
                fill
                sizes={sizes}
                placeholder={image.blurDataUrl ? "blur" : "empty"}
                blurDataURL={image.blurDataUrl}
                className={
                  image.background === "white"
                    ? "object-contain"
                    : "object-cover"
                }
              />
            </span>
          )}
          {hasLight && (
            <span
              aria-hidden
              className="absolute inset-0 bg-product-dim transition-opacity duration-150 ease-out group-has-[[data-light=on]]/card:opacity-0 motion-reduce:transition-none"
            />
          )}
        </span>

        <span
          className={cn(
            "absolute end-0 top-0 overflow-hidden rounded-se-(--product-radius) rounded-es-(--product-radius)",
            // The label's oval is see-through: on plain backdrops it needs no tint to stand out.
            image?.background === "scene"
              ? "bg-glass-chip backdrop-blur-[6px]"
              : "bg-(--label-oval)",
            LABEL_SIZE,
          )}
        >
          <Image
            src="/product-card/ikea-label.svg"
            alt="IKEA"
            width={60}
            height={24}
            className="size-full"
          />
        </span>

        <span
          className={cn(
            "absolute end-[3cqw] bottom-0 flex h-(--tab-h) w-(--tab-w) flex-col items-center justify-center rounded-t-[2px] border-[0.6px] border-glass-border font-price leading-normal text-price-foreground backdrop-blur-[7px] @[240px]:end-[min(var(--product-tab-inset),5.14cqw)]",
            image?.background === "scene"
              ? "bg-(image:--glass-price-scene)"
              : "bg-(image:--glass-price)",
          )}
        >
          <span className="text-[max(14px,calc(var(--tab-h)*0.333))]">
            {price.value}
          </span>
          <span className="text-[max(11px,calc(var(--tab-h)*0.233))] font-extralight">
            {price.unit}
          </span>
        </span>
      </Link>

      <div className="flex items-start justify-end pe-[3cqw] @[240px]:pe-[min(var(--product-tab-inset),5.14cqw)]">
        {hasLight && (
          <div className="me-auto">
            <LightSwitch productName={name} />
          </div>
        )}
        <CartStepper
          productId={product.id}
          variantId={product.variants[0]?.id ?? null}
          productName={name}
          disabled={product.availability === "out_of_stock"}
          max={orderLimit({
            stock: product.variants[0]?.stock ?? product.stock,
            maxPerOrder: product.maxPerOrder,
          })}
        />
      </div>
    </article>
  );
}

export function ProductCardSkeleton({ className }: { className?: string }) {
  return (
    <Skeleton
      className={cn("aspect-[400/460] w-full rounded-[2px]", className)}
    />
  );
}
