import { ChevronLeft } from "lucide-react";
import { formatMeasurement } from "@/lib/catalog/specs";
import type { Product } from "@/types/catalog";

// The source lists the main ones first; the specs below have them all.
const KEY_SIZES = 3;

/** Next to the photo: what it is, whether it fits, and what to know before buying. */
export function ProductHighlights({
  product: { description, dimensions, notes },
  specsId,
}: {
  product: Pick<Product, "description" | "dimensions" | "notes">;
  /** The specs section further down the page. */
  specsId: string;
}) {
  return (
    <div className="flex flex-col gap-[24px]">
      <p className="text-[15px]/[30px]">{description.fa}</p>

      {dimensions.length > 0 && (
        <section>
          <h2 className="text-[14px]/[24px] font-bold">اندازه‌های اصلی</h2>
          <dl className="mt-[4px]">
            {dimensions.slice(0, KEY_SIZES).map(({ label, value, unit }) => (
              <div
                key={label.en}
                className="flex items-baseline justify-between gap-4 border-b border-divider py-[8px] text-[14px]/[24px]"
              >
                <dt className="text-muted-foreground">{label.fa}</dt>
                <dd>{formatMeasurement(value, unit)}</dd>
              </div>
            ))}
          </dl>
          <a
            href={`#${specsId}`}
            className="mt-[12px] inline-flex items-center gap-[4px] rounded-[2px] text-[14px]/[24px] underline-offset-[6px] outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          >
            همه مشخصات
            <ChevronLeft
              aria-hidden
              strokeWidth={1.5}
              className="size-[16px] ltr:-scale-x-100"
            />
          </a>
        </section>
      )}

      {notes.length > 0 && (
        <section>
          <h2 className="text-[14px]/[24px] font-bold">پیش از خرید بدانید</h2>
          <ul className="mt-[4px] flex list-disc flex-col gap-[4px] ps-[18px] text-[14px]/[26px] text-muted-foreground marker:text-divider">
            {notes.map((note) => (
              <li key={note.en}>{note.fa}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
