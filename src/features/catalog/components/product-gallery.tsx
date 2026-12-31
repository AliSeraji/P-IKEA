"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useDragScroll } from "@/components/common/horizontal-list/use-drag-scroll";
import { LightSwitch } from "@/components/common/product-card/light-switch";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ImageAsset } from "@/types/catalog";
import { SWATCH, SwatchPhoto } from "./photo-swatch";

type ProductGalleryProps = {
  images: ImageAsset[];
  productName: string;
  hasLight: boolean;
  activeIndex: number;
  onActiveIndexChange: (index: number) => void;
  className?: string;
};

const PHOTO_SIZES =
  "(min-width: 1280px) 460px, (min-width: 1024px) 420px, (min-width: 768px) 46vw, 92vw";

/**
 * The framed photo with thumbnails under it, or bars on phones. Photos are swiped or dragged, and
 * lamps get the card's switch at the corner of the frame.
 */
export function ProductGallery({
  images,
  productName,
  hasLight,
  activeIndex,
  onActiveIndexChange,
  className,
}: ProductGalleryProps) {
  const [track, setTrack] = useState<HTMLUListElement | null>(null);
  const shownIndex = useRef(0);
  useDragScroll(track, true);

  useEffect(() => {
    if (!track) return;
    const slides = Array.from(track.children);
    const observer = new IntersectionObserver(
      (entries) => {
        const shown = entries.find((entry) => entry.isIntersecting);
        if (!shown) return;
        shownIndex.current = slides.indexOf(shown.target);
        onActiveIndexChange(shownIndex.current);
      },
      { root: track, threshold: 0.6 },
    );
    slides.forEach((slide) => observer.observe(slide));
    return () => observer.disconnect();
  }, [track, onActiveIndexChange]);

  // Follows the thumbnails; a swipe has already moved the track itself.
  useEffect(() => {
    if (!track || shownIndex.current === activeIndex) return;
    const slide = track.children[activeIndex];
    if (slide instanceof HTMLElement)
      track.scrollTo({ left: slide.offsetLeft });
  }, [track, activeIndex]);

  const hasMore = images.length > 1;

  return (
    <div
      className={cn(
        "group/photo min-w-0 [--product-frame:#d0d0d0] [--tab-h:44px] xl:[--tab-h:56px]",
        className,
      )}
    >
      <div
        className={cn(
          "relative aspect-square rounded-[2px] bg-product-frame p-[3px]",
          hasLight && "rounded-es-none",
        )}
      >
        <ul
          ref={setTrack}
          aria-label={`عکس‌های ${productName}`}
          tabIndex={hasMore ? 0 : undefined}
          className={cn(
            "relative flex size-full snap-x snap-mandatory gap-[4px] overflow-x-auto overflow-y-hidden overscroll-x-contain bg-white outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:scroll-smooth",
            "data-dragging:cursor-grabbing data-dragging:snap-none data-dragging:scroll-auto data-dragging:select-none",
          )}
        >
          {images.map((image, index) => {
            const isCutout = image.background === "white";
            return (
              <li
                key={image.url}
                data-scroller-item
                className="relative size-full shrink-0 snap-start snap-always"
              >
                <Image
                  src={image.url}
                  alt={image.alt}
                  fill
                  sizes={PHOTO_SIZES}
                  preload={index === 0}
                  placeholder={image.blurDataUrl ? "blur" : "empty"}
                  blurDataURL={image.blurDataUrl}
                  className={
                    isCutout ? "object-contain p-[4%]" : "object-cover"
                  }
                />
              </li>
            );
          })}
        </ul>
        {hasLight && (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-[3px] bg-product-dim transition-opacity duration-150 ease-out group-has-[[data-light=on]]/photo:opacity-0 motion-reduce:transition-none"
          />
        )}
        <span
          role="img"
          aria-label="IKEA"
          className="pointer-events-none absolute end-0 top-0 h-[24px] w-[60px] overflow-hidden rounded-se-[2px] rounded-es-[2px] bg-white xl:h-[28px] xl:w-[70px]"
        >
          {/* A mask, so the plate always has the colour of the frame. */}
          <span className="block size-full bg-product-frame mask-[url(/product-card/ikea-label.svg)] mask-size-[100%_100%] mask-no-repeat" />
        </span>
      </div>

      {(hasLight || hasMore) && (
        <div className="flex items-start gap-[12px]">
          {hasLight && <LightSwitch productName={productName} />}
          {hasMore && (
            <>
              <div className="flex flex-1 gap-[8px] md:hidden">
                {images.map((image, index) => (
                  <button
                    key={image.url}
                    type="button"
                    aria-label={`عکس ${formatNumber(index + 1)}`}
                    aria-current={index === activeIndex || undefined}
                    onClick={() => onActiveIndexChange(index)}
                    className="group/bar h-[32px] flex-1 outline-none"
                  >
                    <span className="block h-[3px] rounded-full bg-divider transition-colors group-focus-visible/bar:ring-2 group-focus-visible/bar:ring-ring group-aria-[current]/bar:bg-foreground" />
                  </button>
                ))}
              </div>
              <ul className="mt-[12px] hidden flex-wrap gap-[8px] md:flex">
                {images.map((image, index) => (
                  <li key={image.url} className="w-[60px] xl:w-[72px]">
                    <button
                      type="button"
                      aria-label={`نمایش عکس ${formatNumber(index + 1)}`}
                      aria-current={index === activeIndex || undefined}
                      onClick={() => onActiveIndexChange(index)}
                      className={cn(
                        SWATCH,
                        "cursor-pointer hover:after:border-product-frame focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 aria-[current]:after:border-foreground",
                      )}
                    >
                      <SwatchPhoto image={image} />
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  );
}
