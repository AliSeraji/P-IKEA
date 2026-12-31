import { Barcode, type LucideIcon, Package } from "lucide-react";
import { formatPackageTotal } from "@/lib/catalog/specs";
import { toPersianDigits } from "@/lib/format";
import type { Product } from "@/types/catalog";

function Fact({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-[12px]">
      <Icon
        aria-hidden
        strokeWidth={1.25}
        className="mt-[2px] size-[20px] shrink-0"
      />
      <div>
        <dt className="text-[13px]/[24px] text-muted-foreground">{label}</dt>
        <dd className="text-[14px]/[24px]">{value}</dd>
      </div>
    </div>
  );
}

/** Under the button: what to carry home, and the number to ask for in the store. */
export function PurchaseFacts({
  product: { packages, source },
}: {
  product: Pick<Product, "packages" | "source">;
}) {
  if (packages.length === 0 && !source) return null;

  return (
    <dl className="mt-[20px] flex flex-col gap-[12px] border-t border-divider pt-[20px]">
      {packages.length > 0 && (
        <Fact
          icon={Package}
          label="بسته‌بندی"
          value={formatPackageTotal(packages)}
        />
      )}
      {source && (
        <Fact
          icon={Barcode}
          label="کد محصول"
          value={toPersianDigits(source.articleNumber)}
        />
      )}
    </dl>
  );
}
