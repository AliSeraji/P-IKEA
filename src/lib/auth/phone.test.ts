import { describe, expect, it } from "vitest";
import { normalizeIranMobile, toNationalPhone } from "./phone";

describe("normalizeIranMobile", () => {
  it.each([
    ["09121234567", "+989121234567"],
    ["+989121234567", "+989121234567"],
    ["989121234567", "+989121234567"],
    ["00989121234567", "+989121234567"],
    ["9121234567", "+989121234567"],
    ["۰۹۱۲۱۲۳۴۵۶۷", "+989121234567"],
    ["٠٩١٢١٢٣٤٥٦٧", "+989121234567"],
    ["0912 123 4567", "+989121234567"],
    ["0912-123-4567", "+989121234567"],
  ])("normalizes %s", (input, expected) => {
    expect(normalizeIranMobile(input)).toBe(expected);
  });

  it.each([
    "",
    "0912123456",
    "091212345678",
    "02112345678",
    "+14155550100",
    "abc",
    "08121234567",
  ])("rejects %s", (input) => {
    expect(normalizeIranMobile(input)).toBeNull();
  });

  it("converts E.164 back to the national format", () => {
    expect(toNationalPhone("+989121234567")).toBe("09121234567");
  });
});
