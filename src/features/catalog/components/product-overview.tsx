"use client";

import { type ReactNode, useId, useState } from "react";
import { FavoriteButton } from "@/components/common/favorite-button";
import { CartStepper } from "@/components/common/product-card/cart-stepper";
import { orderLimit } from "@/lib/catalog/product";
import { variantAvailability } from "@/lib/catalog/specs";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/catalog";
import { BuyBar } from "./buy-bar";
import { SWATCH, SwatchPhoto } from "./photo-swatch";
import { ProductGallery } from "./product-gallery";
import { StockStatus } from "./stock-status";

type ProductOverviewProps = {
  product: Pick<
    Product,
    | "id"
    | "name"
    | "color"
    | "images"
    | "price"
    | "variants"
    | "availability"
    | "stock"
    | "maxPerOrder"
    | "hasLight"
  >;
  /** Below the button, inside the purchase box. */
  facts: ReactNode;
  /** Description, main sizes and notes. */
  highlights: ReactNode;
};

const ADD_LABEL = "افزودن به سبد خرید";

// The page's main button is the design's flat black, not the see-through one of the cards.
const SOLID_BUTTON =
  "[--glass-button-from:#0e0f10] [--glass-button-to:#0e0f10]";

/**
 * The first screen. Three columns from `xl` up: photos, product, purchase box. Two columns from
 * `md` up, and one on phones, with the purchase box right after the name and colours.
 */
export function ProductOverview({
  product,
  facts,
  highlights,
}: ProductOverviewProps) {
  const [variantId, setVariantId] = useState(product.variants[0]?.id ?? null);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [buyButton, setBuyButton] = useState<HTMLElement | null>(null);
  const groupName = useId();

  const variant = product.variants.find(({ id }) => id === variantId) ?? null;
  const color = variant?.color ?? product.color;
  const images = variant?.images.length ? variant.images : product.images;
  const price = variant?.price ?? product.price;
  const stock = variant?.stock ?? product.stock;
  const availability = variant
    ? variantAvailability(variant)
    : product.availability;
  const isSoldOut = availability === "out_of_stock";
  const name = product.name.fa;

  function selectVariant(id: string) {
    setVariantId(id);
    setPhotoIndex(0);
  }

  const stepperProps = {
    productId: product.id,
    variantId,
    productName: name,
    disabled: isSoldOut,
    max: orderLimit({ stock, maxPerOrder: product.maxPerOrder }),
    className: "rounded-[2px] border-0",
  };

  return (
    <>
      {/* The last row takes the height that the photo needs, so the text doesn't spread out. */}
      <div className="grid gap-[20px] md:grid-cols-2 md:grid-rows-[auto_auto_1fr] md:gap-x-[32px] md:gap-y-[24px] lg:grid-cols-[420px_minmax(0,1fr)] lg:gap-x-[48px] xl:grid-cols-[460px_minmax(0,1fr)_312px] xl:grid-rows-[auto_1fr] xl:gap-x-[40px]">
        <ProductGallery
          key={variantId}
          images={images}
          productName={name}
          hasLight={product.hasLight}
          activeIndex={photoIndex}
          onActiveIndexChange={setPhotoIndex}
          className="md:row-span-3 md:self-start xl:row-span-2"
        />

        <div className="min-w-0">
          <div className="flex items-start justify-between gap-[16px]">
            <h1 className="text-[22px]/[36px] font-bold text-balance md:text-[24px]/[40px]">
              {name}
            </h1>
            <FavoriteButton productId={product.id} productName={name} />
          </div>
          {color && (
            <p className="mt-[4px] text-[15px]/[28px] text-muted-foreground">
              {color.fa}
            </p>
          )}

          {product.variants.length > 1 && (
            <fieldset className="mt-[20px]">
              <legend className="text-[14px]/[24px] font-bold">
                انتخاب رنگ
              </legend>
              <div className="mt-[8px] grid grid-cols-[repeat(auto-fill,64px)] gap-[8px]">
                {product.variants.map((option) => {
                  const label = option.color?.fa ?? option.name.fa;
                  const photo = option.images[0];
                  return (
                    <label
                      key={option.id}
                      title={label}
                      className={cn(
                        SWATCH,
                        "cursor-pointer hover:after:border-product-frame has-checked:after:border-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2",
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
        </div>

        <section
          aria-label="خرید"
          className="self-start md:rounded-[4px] md:border md:border-divider md:p-[24px] xl:col-start-3 xl:row-span-2 xl:row-start-1"
        >
          <p className="flex flex-wrap items-baseline gap-x-[8px] font-price">
            <span className="text-[28px]/[40px] font-medium">
              {formatNumber(price.amount)}
            </span>
            <span className="text-[15px]/[24px]">تومان</span>
            {price.compareAtAmount !== null && (
              <s className="text-[15px]/[24px] text-muted-foreground">
                <span className="sr-only">قیمت قبلی: </span>
                {formatNumber(price.compareAtAmount)}
              </s>
            )}
          </p>

          <div
            ref={setBuyButton}
            className={cn(
              "mt-[16px] [--glyph-size:20px] [--tab-h:56px] [--tab-w:100%]",
              SOLID_BUTTON,
            )}
          >
            <CartStepper key={variantId} {...stepperProps} label={ADD_LABEL} />
            <StockStatus availability={availability} stock={stock} />
          </div>

          {facts}
        </section>

        <div className="min-w-0 xl:col-start-2 xl:row-start-2">
          {highlights}
        </div>
      </div>

      <BuyBar button={buyButton}>
        <p className="shrink-0 font-price">
          <span className="block text-[18px]/[24px]">
            {formatNumber(price.amount)}
          </span>
          <span className="block text-[12px]/[18px]">تومان</span>
        </p>
        <div
          className={cn(
            "w-full max-w-[220px] [--glyph-size:20px] [--tab-h:48px] [--tab-w:100%]",
            SOLID_BUTTON,
          )}
        >
          <CartStepper
            key={variantId}
            {...stepperProps}
            label={isSoldOut ? "ناموجود" : ADD_LABEL}
          />
        </div>
      </BuyBar>
    </>
  );
}
