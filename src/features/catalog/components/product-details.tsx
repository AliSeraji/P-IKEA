import { Plus } from "lucide-react";
import type { ReactNode } from "react";
import { formatMeasurement, formatPackage } from "@/lib/catalog/specs";
import { formatNumber, toPersianDigits } from "@/lib/format";
import type { Product } from "@/types/catalog";

type Row = { label: string; value: ReactNode };

function SpecRows({ rows }: { rows: Row[] }) {
  return (
    <dl>
      {rows.map(({ label, value }, index) => (
        <div
          key={index}
          className="grid grid-cols-[2fr_3fr] gap-4 py-[7px] text-[14px]/[26px]"
        >
          <dt className="text-muted-foreground">{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function SpecGroup({
  title,
  open,
  children,
}: {
  title: string;
  open?: boolean;
  children: ReactNode;
}) {
  return (
    <details open={open} className="group/spec border-b border-divider">
      <summary className="flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-4 rounded-[2px] text-[16px]/[24px] outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
        <h3>{title}</h3>
        <Plus
          aria-hidden
          strokeWidth={1}
          className="size-[24px] shrink-0 transition-transform duration-150 group-open/spec:rotate-45 motion-reduce:transition-none"
        />
      </summary>
      <div className="pb-[20px]">{children}</div>
    </details>
  );
}

/** Below the overview: the description, and the specs as groups that open and close. */
export function ProductDetails({ product }: { product: Product }) {
  const { notes, dimensions, materials, care, packages, source } = product;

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
    <div className="grid gap-8 lg:grid-cols-[400px_minmax(0,1fr)] lg:gap-[40px]">
      <section>
        <h2 className="text-[20px]/[32px] font-bold">درباره محصول</h2>
        <p className="mt-[12px] text-[16px]/[32px]">{product.description.fa}</p>
        {notes.length > 0 && (
          <ul className="mt-[16px] flex flex-col gap-[8px] border-s-2 border-product-frame ps-[14px] text-[14px]/[26px] text-muted-foreground">
            {notes.map((note) => (
              <li key={note.en}>{note.fa}</li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-[20px]/[32px] font-bold">مشخصات</h2>
        <div className="mt-[12px] border-t border-divider">
          <SpecGroup title="مشخصات کلی" open>
            <SpecRows rows={general} />
          </SpecGroup>
          {dimensions.length > 0 && (
            <SpecGroup title="ابعاد و اندازه‌ها" open>
              <SpecRows
                rows={dimensions.map(({ label, value, unit }) => ({
                  label: label.fa,
                  value: formatMeasurement(value, unit),
                }))}
              />
            </SpecGroup>
          )}
          {materials.length > 0 && (
            <SpecGroup title="جنس">
              <SpecRows
                rows={materials.map(({ part, material }) => ({
                  label: part?.fa ?? "کل محصول",
                  value: material.fa,
                }))}
              />
            </SpecGroup>
          )}
          {care.length > 0 && (
            <SpecGroup title="نگهداری و شست‌وشو">
              <ul className="flex flex-col gap-[8px] text-[14px]/[26px]">
                {care.map((tip) => (
                  <li key={tip.en}>{tip.fa}</li>
                ))}
              </ul>
            </SpecGroup>
          )}
          {packages.length > 0 && (
            <SpecGroup title="بسته‌بندی">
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
            </SpecGroup>
          )}
        </div>
      </section>
    </div>
  );
}
