import { describe, expect, it } from "vitest";
import {
  formatMeasurement,
  formatPackage,
  productSubtitle,
  variantAvailability,
} from "./specs";

const height = {
  label: { fa: "ارتفاع", en: "Height" },
  value: 42,
  unit: "cm" as const,
};

describe("product specs", () => {
  it("shows measurements with Persian digits and units", () => {
    expect(formatMeasurement(42, "cm")).toBe("۴۲ سانتی‌متر");
    expect(formatMeasurement(1.5, "m²")).toBe("۱٫۵ متر مربع");
  });

  it("builds the subtitle from what is known", () => {
    const color = { fa: "مشکی", en: "Black" };
    expect(productSubtitle({ color, dimensions: [height] })).toBe(
      "مشکی، ارتفاع ۴۲ سانتی‌متر",
    );
    expect(productSubtitle({ color, dimensions: [] })).toBe("مشکی");
    expect(productSubtitle({ color: null, dimensions: [] })).toBeNull();
  });

  it("describes box and tube packages", () => {
    const box = {
      quantity: 1,
      lengthCm: 65,
      widthCm: 21,
      heightCm: 20,
      diameterCm: null,
      weightKg: 3.71,
    };
    expect(formatPackage(box)).toBe("۶۵ × ۲۱ × ۲۰ سانتی‌متر، ۳٫۷۱ کیلوگرم");
    expect(
      formatPackage({
        ...box,
        widthCm: null,
        heightCm: null,
        diameterCm: 12,
        weightKg: null,
      }),
    ).toBe("۶۵ سانتی‌متر، قطر ۱۲ سانتی‌متر");
  });

  it("derives a variant's availability from its stock", () => {
    expect(variantAvailability({ stock: 0 })).toBe("out_of_stock");
    expect(variantAvailability({ stock: 3 })).toBe("low_stock");
    expect(variantAvailability({ stock: 4 })).toBe("in_stock");
  });
});
