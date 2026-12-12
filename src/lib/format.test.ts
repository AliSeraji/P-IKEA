import { describe, expect, it } from "vitest";
import {
  formatNumber,
  formatToman,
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
