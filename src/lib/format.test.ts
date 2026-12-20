import { describe, expect, it } from "vitest";
import {
  formatNumber,
  formatToman,
  formatTomanParts,
  toEnglishDigits,
  toPersianDigits,
} from "./format";

describe("toEnglishDigits", () => {
  it("converts Persian and Arabic-Indic digits", () => {
    expect(toEnglishDigits("۰۹۱۲۳۴۵۶۷۸۹")).toBe("09123456789");
    expect(toEnglishDigits("٠١٢٣٤٥٦٧٨٩")).toBe("0123456789");
  });

  it("keeps English digits and other characters", () => {
    expect(toEnglishDigits("+98 912-۱۲۳")).toBe("+98 912-123");
  });
});

describe("toPersianDigits", () => {
  it("converts numbers and strings", () => {
    expect(toPersianDigits(1234567890)).toBe("۱۲۳۴۵۶۷۸۹۰");
    expect(toPersianDigits("کد 42")).toBe("کد ۴۲");
  });
});

describe("formatNumber / formatToman", () => {
  it("uses Persian digits with grouping", () => {
    expect(formatNumber(1250000)).toBe("۱٬۲۵۰٬۰۰۰");
    expect(formatToman(98000)).toBe("۹۸٬۰۰۰ تومان");
  });
});

describe("formatTomanParts", () => {
  it("shows amounts from 1,000 Toman up in thousands", () => {
    expect(formatTomanParts(5_650_000)).toEqual({
      value: formatNumber(5_650),
      unit: "هزار تومان",
    });
  });

  it("keeps non-round amounts exact", () => {
    expect(formatTomanParts(5_650_500).value).toBe(formatNumber(5_650.5));
  });

  it("uses plain Toman below 1,000", () => {
    expect(formatTomanParts(950)).toEqual({
      value: formatNumber(950),
      unit: "تومان",
    });
  });
});
