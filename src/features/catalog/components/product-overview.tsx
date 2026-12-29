"use client";

import Image from "next/image";
import { type ReactNode, useId, useState } from "react";
import { CartStepper } from "@/components/common/product-card/cart-stepper";
import { variantAvailability } from "@/lib/catalog/specs";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ImageAsset, Product } from "@/types/catalog";
import { ProductGallery } from "./product-gallery";
import { StockStatus } from "./stock-status";

type ProductOverviewProps = {
  product: Pick<
    Product,
    | "id"
    | "name"
    | "images"
    | "price"
    | "variants"
    | "availability"
    | "stock"
    | "hasLight"
  >;
  /** The name and the line under it. */
  children: ReactNode;
};

const SWATCH_GRID =
  "mt-[12px] grid grid-cols-[repeat(4,minmax(0,72px))] gap-x-[min(20px,5%)] gap-y-[12px]";
const SWATCH =
  "relative block aspect-square w-full overflow-hidden rounded-[2px] bg-swatch outline-none after:absolute after:inset-0 after:rounded-[2px] after:border-2 after:border-transparent after:transition-colors";

function SwatchPhoto({ image }: { image: ImageAsset }) {
  return (
    <Image
      src={image.url}
      alt=""
      fill
      sizes="72px"
      className={cn(
        "mix-blend-multiply",
        image.background === "white"
          ? "object-contain p-[4px]"
          : "object-cover",
      )}
    />
  );
}

/** Photo, price, colours and add-to-cart (Figma `490:300`). */
export function ProductOverview({ product, children }: ProductOverviewProps) {
  const [variantId, setVariantId] = useState(product.variants[0]?.id ?? null);
  const [photoIndex, setPhotoIndex] = useState(0);
  const groupName = useId();

  const variant = product.variants.find(({ id }) => id === variantId) ?? null;
  const images = variant?.images.length ? variant.images : product.images;
  const price = variant?.price ?? product.price;
  const stock = variant?.stock ?? product.stock;
  const availability = variant
    ? variantAvailability(variant)
    : product.availability;
  const hasVariants = product.variants.length > 1;
  const hasThumbnails = !hasVariants && images.length > 1;
  const name = product.name.fa;

  function selectVariant(id: string) {
    setVariantId(id);
    setPhotoIndex(0);
  }

  return (
    <div className="grid gap-5 md:grid-cols-2 md:gap-[40px] lg:grid-cols-[400px_368px]">
      <ProductGallery
        key={variantId}
        images={images}
        productName={name}
        hasLight={product.hasLight}
        activeIndex={photoIndex}
        onActiveIndexChange={setPhotoIndex}
        hasThumbnails={hasThumbnails}
      />

      <div className="flex min-w-0 flex-col md:pt-[11px] lg:min-h-[400px] lg:pb-[8px]">
        {children}

        <p className="mt-[15px] flex flex-wrap items-baseline gap-x-[12px] font-price">
          <span className="text-[28px]/[40px]">
            {formatNumber(price.amount)}
          </span>
          <span className="text-[16px]/[24px] font-extralight">تومان</span>
          {price.compareAtAmount !== null && (
            <s className="text-[16px]/[24px] text-muted-foreground">
              <span className="sr-only">قیمت قبلی: </span>
              {formatNumber(price.compareAtAmount)}
            </s>
          )}
        </p>

        {hasVariants && (
          <fieldset className="mt-[25px]">
            <legend className="text-[16px]/[24px]">
              انتخاب رنگ
              {variant?.color && (
                <span aria-hidden className="ms-[8px] text-muted-foreground">
                  {variant.color.fa}
                </span>
              )}
            </legend>
            <div className={SWATCH_GRID}>
              {product.variants.map((option) => {
                const label = option.color?.fa ?? option.name.fa;
                const photo = option.images[0];
                return (
                  <label
                    key={option.id}
                    title={label}
                    className={cn(
                      SWATCH,
                      "cursor-pointer has-checked:after:border-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2",
                      option.stock <= 0 && "opacity-50",
                    )}
                  >
                    <input
                      type="radio"
                      name={groupName}
                      value={option.id}
                      checked={option.id === variantId}
                      onChange={() => selectVariant(option.id)}
                      className="sr-only"
                    />
                    <span className="sr-only">{label}</span>
                    {photo && <SwatchPhoto image={photo} />}
                  </label>
                );
              })}
            </div>
          </fieldset>
        )}

        {hasThumbnails && (
          <div className="mt-[25px] hidden md:block">
            <p className="text-[16px]/[24px]">عکس‌ها</p>
            <div className={SWATCH_GRID}>
              {images.map((image, index) => (
                <button
                  key={image.url}
                  type="button"
                  aria-label={`نمایش عکس ${formatNumber(index + 1)}`}
                  aria-current={index === photoIndex || undefined}
                  onClick={() => setPhotoIndex(index)}
                  className={cn(
                    SWATCH,
                    "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 aria-[current]:after:border-foreground aria-[current]:after:shadow-[inset_0_0_0_2px_#fff]",
                  )}
                >
                  <SwatchPhoto image={image} />
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-auto pt-[24px] [--glass-button-from:#0e0f10] [--glass-button-to:#0e0f10] [--glyph-size:24px] [--tab-h:52px] [--tab-w:100%]">
          <CartStepper
            key={variantId}
            productId={product.id}
            variantId={variantId}
            productName={name}
            disabled={availability === "out_of_stock"}
            className="rounded-t-[2px] rounded-b-none border-0"
          />
          <StockStatus availability={availability} stock={stock} />
        </div>
      </div>
    </div>
  );
}
