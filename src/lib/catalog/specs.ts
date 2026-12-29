import { formatNumber } from "@/lib/format";
import type {
  Availability,
  MeasurementUnit,
  Product,
  ProductPackage,
  Variant,
} from "@/types/catalog";

const UNIT_LABELS: Record<MeasurementUnit, string> = {
  mm: "میلی‌متر",
  cm: "سانتی‌متر",
  m: "متر",
  "m²": "متر مربع",
  l: "لیتر",
  ml: "میلی‌لیتر",
  kg: "کیلوگرم",
  "g/m²": "گرم در متر مربع",
  W: "وات",
  pcs: "عدد",
};

const LOW_STOCK_MAX = 3;

export function formatMeasurement(
  value: number,
  unit: MeasurementUnit,
): string {
  return `${formatNumber(value)} ${UNIT_LABELS[unit]}`;
}

/** The line under the product's name: its colour and its first dimension. */
export function productSubtitle(
  product: Pick<Product, "color" | "dimensions">,
): string | null {
  const [size] = product.dimensions;
  const parts = [
    product.color?.fa,
    size && `${size.label.fa} ${formatMeasurement(size.value, size.unit)}`,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join("، ") : null;
}

export function formatPackage(box: ProductPackage): string {
  const sides = [box.lengthCm, box.widthCm, box.heightCm].filter(
    (side) => side !== null,
  );
  const parts = [
    sides.length > 0 &&
      `${sides.map(formatNumber).join(" × ")} ${UNIT_LABELS.cm}`,
    box.diameterCm !== null && `قطر ${formatMeasurement(box.diameterCm, "cm")}`,
    box.weightKg !== null && formatMeasurement(box.weightKg, "kg"),
  ].filter(Boolean);
  return parts.join("، ");
}

export function variantAvailability({
  stock,
}: Pick<Variant, "stock">): Availability {
  if (stock <= 0) return "out_of_stock";
  return stock <= LOW_STOCK_MAX ? "low_stock" : "in_stock";
}
