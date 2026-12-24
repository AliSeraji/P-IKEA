import Image from "next/image";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { productHref } from "@/lib/catalog/product";
import { formatTomanParts } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/catalog";
import { CartStepper } from "./cart-stepper";
import { LightSwitch } from "./light-switch";

type ProductCardProps = {
  product: Product;
  /** `light` is for the light home section; use it inside `.theme-light`. */
  tone?: "dark" | "light";
  /** Which Figma frame sets the proportions of the price, buttons and IKEA chip. */
  size?: "large" | "small";
  /** Rendered width of the photo; match the list/grid item widths. */
  sizes?: string;
  className?: string;
};

// Proportions follow the two Figma frames (large 400 px, small 292 px wide, tabs 60 px tall in
// both); `cqw` units scale them with the card width, and `max()` floors keep text readable and
// controls 44 px on narrow phone cards. The tabs share `--tab-w` / `--tab-h`.
const SIZES = {
  large: {
    card: "[--tab-h:max(2.75rem,15cqw)] [--tab-w:max(min(5.5rem,62cqw),35cqw)]",
    brand: "h-[max(1rem,6cqw)] w-[max(2.5rem,15cqw)]",
  },
  small: {
    card: "[--tab-h:max(2.75rem,20.5cqw)] [--tab-w:max(min(5.5rem,62cqw),47.95cqw)]",
    brand: "h-[max(1rem,8.2cqw)] w-[max(2.5rem,20.5cqw)]",
  },
};

const TONES = {
  dark: {
    brand:
      "rounded-se-xs rounded-es-xs border-[0.6px] border-glass-border bg-glass-chip backdrop-blur-[6px]",
    brandLogo: "/product-card/brand-ikea.svg",
    brandLogoSize: "size-full",
  },
  light: {
    brand: "rounded-se-[4px] rounded-es-[4px] bg-product-frame-light",
    brandLogo: "/product-card/brand-ikea-light.svg",
    brandLogoSize: "h-[81.25%] w-[86.7%]",
  },
};

/** The photo's frame: border or fill, corner radius, and the gap around the photo. */
function frameStyles(tone: "dark" | "light", hasLight: boolean) {
  if (tone === "light") {
    return {
      frame: "rounded-[4px] bg-product-frame-light p-px",
      photo: "rounded-[3px]",
    };
  }
  const gradient =
    "border-[0.5px] bg-linear-to-b from-product-frame-from to-product-frame-to p-[2px]";
  return {
    frame: hasLight
      ? cn(gradient, "rounded-t-xs border-glass-border")
      : cn(gradient, "rounded-xs border-product-frame-border"),
    photo: "rounded-xs",
  };
}

/** Distance of the price tab and the cart buttons from the card's end edge. */
function tabInsets(size: "large" | "small", hasLight: boolean) {
  if (size === "small") {
    return {
      price: "end-[3cqw] @[15rem]:end-[6.2cqw]",
      controls: "pe-[3cqw] @[15rem]:pe-[6.2cqw]",
    };
  }
  return hasLight
    ? { price: "end-[3cqw]", controls: "pe-[3cqw]" }
    : { price: "end-[3.75cqw]", controls: "pe-[3.75cqw]" };
}

export function ProductCard({
  product,
  tone = "dark",
  size = tone === "light" ? "small" : "large",
  sizes = "(min-width: 1024px) 288px, (min-width: 640px) 224px, 42vw",
  className,
}: ProductCardProps) {
  const image = product.images[0];
  const price = formatTomanParts(product.price.amount);
  const name = product.name.fa;
  const { hasLight } = product;
  const toneStyles = TONES[tone];
  const { frame, photo } = frameStyles(tone, hasLight);
  const insets = tabInsets(size, hasLight);

  return (
    <article
      className={cn(
        "group/card @container relative",
        SIZES[size].card,
        className,
      )}
    >
      <Link
        href={productHref(product)}
        className={cn(
          "relative block aspect-square outline-none focus-visible:ring-2 focus-visible:ring-ring",
          frame,
        )}
      >
        <span className="sr-only">{name}</span>
        <span
          className={cn(
            "relative block size-full overflow-hidden bg-white",
            photo,
          )}
        >
          {image && (
            <Image
              src={image.url}
              alt={image.alt}
              fill
              sizes={sizes}
              placeholder={image.blurDataUrl ? "blur" : "empty"}
              blurDataURL={image.blurDataUrl}
              className={hasLight ? "object-cover" : "object-contain"}
            />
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
            "absolute end-0 top-0 grid place-items-center",
            SIZES[size].brand,
            toneStyles.brand,
          )}
        >
          <Image
            src={toneStyles.brandLogo}
            alt="IKEA"
            width={60}
            height={24}
            className={toneStyles.brandLogoSize}
          />
        </span>

        <span
          className={cn(
            "absolute bottom-0 flex h-(--tab-h) w-(--tab-w) flex-col items-center justify-center rounded-t-xs border-[0.6px] border-glass-border bg-glass-price leading-normal text-white backdrop-blur-[7px] [text-shadow:0_1px_3px_rgb(0_0_0/0.45)]",
            insets.price,
          )}
        >
          <span className="text-[max(0.875rem,calc(var(--tab-h)*0.333))]">
            {price.value}
          </span>
          <span className="text-[max(0.6875rem,calc(var(--tab-h)*0.233))] font-extralight">
            {price.unit}
          </span>
        </span>
      </Link>

      <div className={cn("flex items-start justify-end", insets.controls)}>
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
