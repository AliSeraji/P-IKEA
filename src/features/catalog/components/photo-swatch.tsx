import Image from "next/image";
import { cn } from "@/lib/utils";
import type { ImageAsset } from "@/types/catalog";

/** The small square of a thumbnail or a colour; `after` is the line around the chosen one. */
export const SWATCH =
  "relative block aspect-square w-full overflow-hidden rounded-[2px] bg-swatch outline-none after:absolute after:inset-0 after:rounded-[2px] after:border-2 after:border-transparent after:transition-colors";

export function SwatchPhoto({ image }: { image: ImageAsset }) {
  return (
    <Image
      src={image.url}
      alt=""
      fill
      sizes="80px"
      className={cn(
        "mix-blend-multiply",
        image.background === "white"
          ? "object-contain p-[4px]"
          : "object-cover",
      )}
    />
  );
}
