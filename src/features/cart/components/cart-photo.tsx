import Image from "next/image";
import { cn } from "@/lib/utils";
import type { ImageAsset } from "@/types/catalog";

type CartPhotoProps = {
  image: ImageAsset | null;
  /** Rendered width of the photo. */
  sizes: string;
  className?: string;
};

/** Decorative: the name of the product is always next to it. */
export function CartPhoto({ image, sizes, className }: CartPhotoProps) {
  return (
    <span
      className={cn(
        "relative block aspect-square overflow-hidden rounded-[4px] border border-product-frame bg-white",
        className,
      )}
    >
      {image && (
        <Image
          src={image.url}
          alt=""
          fill
          sizes={sizes}
          className={
            image.background === "white"
              ? "object-contain p-[5%]"
              : "object-cover"
          }
        />
      )}
    </span>
  );
}
