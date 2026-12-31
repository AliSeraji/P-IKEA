import Image from "next/image";
import type { ReactNode } from "react";
import { Disclosure } from "@/components/common/disclosure";
import { formatMeasurement, formatPackage } from "@/lib/catalog/specs";
import { formatNumber, toPersianDigits } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/catalog";

type Row = { label: string; value: ReactNode };

function SpecRows({ rows }: { rows: Row[] }) {
  return (
    <dl>
      {rows.map(({ label, value }, index) => (
        <div
          key={index}
          className="grid grid-cols-[2fr_3fr] gap-4 py-[6px] text-[14px]/[26px] sm:grid-cols-[180px_minmax(0,1fr)]"
        >
          <dt className="text-muted-foreground">{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** All specs in drawers, next to a photo of the product in a room. */
export function ProductDetails({
  product,
  id,
}: {
  product: Product;
  id: string;
}) {
  const { dimensions, materials, care, packages, source } = product;
  const roomPhoto = product.images
    .slice(1)
    .find(({ background }) => background === "scene");

  const general: Row[] = [
    { label: "نوع محصول", value: product.productType.fa },
    { label: "نام اصلی", value: <bdi lang="en">{product.name.en}</bdi> },
    ...(product.color ? [{ label: "رنگ", value: product.color.fa }] : []),
    ...(source
      ? [
          {
            label: "کد محصول",
            value: <bdi>{toPersianDigits(source.articleNumber)}</bdi>,
          },
        ]
      : []),
  ];

  return (
    <section
      id={id}
      className={cn(
        "scroll-mt-[76px]",
        roomPhoto &&
          "grid gap-[32px] md:grid-cols-[minmax(0,1fr)_280px] lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-[56px] xl:grid-cols-[minmax(0,1fr)_460px] xl:gap-[80px]",
      )}
    >
      <div>
        <h2 className="text-[20px]/[32px] font-bold md:text-[24px]/[36px]">
          مشخصات محصول
        </h2>
        <div className="mt-[16px] border-t border-divider">
          <Disclosure title="مشخصات کلی" defaultOpen>
            <SpecRows rows={general} />
          </Disclosure>
          {dimensions.length > 0 && (
            <Disclosure title="ابعاد و اندازه‌ها" defaultOpen>
              <SpecRows
                rows={dimensions.map(({ label, value, unit }) => ({
                  label: label.fa,
                  value: formatMeasurement(value, unit),
                }))}
              />
            </Disclosure>
          )}
          {materials.length > 0 && (
            <Disclosure title="جنس">
              <SpecRows
                rows={materials.map(({ part, material }) => ({
                  label: part?.fa ?? "کل محصول",
                  value: material.fa,
                }))}
              />
            </Disclosure>
          )}
          {care.length > 0 && (
            <Disclosure title="نگهداری و شست‌وشو">
              <ul className="flex flex-col gap-[8px] text-[14px]/[26px]">
                {care.map((tip) => (
                  <li key={tip.en}>{tip.fa}</li>
                ))}
              </ul>
            </Disclosure>
          )}
          {packages.length > 0 && (
            <Disclosure title="بسته‌بندی">
              <SpecRows
                rows={packages.map((box, index) => ({
                  label:
                    `بسته ${formatNumber(index + 1)}` +
                    (box.quantity > 1
                      ? ` (${formatNumber(box.quantity)} عدد)`
                      : ""),
                  value: formatPackage(box),
                }))}
              />
            </Disclosure>
          )}
        </div>
      </div>

      {roomPhoto && (
        <figure className="md:sticky md:top-[80px] md:self-start">
          <div className="relative aspect-square overflow-hidden rounded-[4px] bg-swatch">
            <Image
              src={roomPhoto.url}
              alt=""
              fill
              sizes="(min-width: 1280px) 460px, (min-width: 1024px) 380px, (min-width: 768px) 280px, 92vw"
              className="object-cover"
            />
          </div>
          <figcaption className="mt-[12px] text-[13px]/[22px] text-muted-foreground">
            {roomPhoto.alt}
          </figcaption>
        </figure>
      )}
    </section>
  );
}
