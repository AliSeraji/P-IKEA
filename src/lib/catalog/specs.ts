import { formatNumber } from "@/lib/format";
import type {
  Availability,
  MeasurementUnit,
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

/** "۲ بسته، ۷۲٫۷۸ کیلوگرم": how much there is to carry. */
export function formatPackageTotal(boxes: ProductPackage[]): string {
  const count = boxes.reduce((total, { quantity }) => total + quantity, 0);
  const weight = boxes.reduce(
    (total, { quantity, weightKg }) => total + quantity * (weightKg ?? 0),
    0,
  );
  const isWeightKnown = boxes.every(({ weightKg }) => weightKg !== null);
  return [
    `${formatNumber(count)} بسته`,
    isWeightKnown && formatMeasurement(Math.round(weight * 100) / 100, "kg"),
  ]
    .filter(Boolean)
    .join("، ");
}

export function variantAvailability({
  stock,
}: Pick<Variant, "stock">): Availability {
  if (stock <= 0) return "out_of_stock";
  return stock <= LOW_STOCK_MAX ? "low_stock" : "in_stock";
}
