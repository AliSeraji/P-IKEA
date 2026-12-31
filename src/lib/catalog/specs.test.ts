import { describe, expect, it } from "vitest";
import {
  formatMeasurement,
  formatPackage,
  formatPackageTotal,
  variantAvailability,
} from "./specs";

describe("product specs", () => {
  it("shows measurements with Persian digits and units", () => {
    expect(formatMeasurement(42, "cm")).toBe("۴۲ سانتی‌متر");
    expect(formatMeasurement(1.5, "m²")).toBe("۱٫۵ متر مربع");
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

  it("adds up how much there is to carry", () => {
    const box = {
      quantity: 2,
      lengthCm: null,
      widthCm: null,
      heightCm: null,
      diameterCm: null,
      weightKg: 18.66,
    };
    expect(
      formatPackageTotal([box, { ...box, quantity: 1, weightKg: 22 }]),
    ).toBe("۳ بسته، ۵۹٫۳۲ کیلوگرم");
    expect(formatPackageTotal([box, { ...box, weightKg: null }])).toBe(
      "۴ بسته",
    );
  });

  it("derives a variant's availability from its stock", () => {
    expect(variantAvailability({ stock: 0 })).toBe("out_of_stock");
    expect(variantAvailability({ stock: 3 })).toBe("low_stock");
    expect(variantAvailability({ stock: 4 })).toBe("in_stock");
  });
});
