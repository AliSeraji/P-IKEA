import { describe, expect, it } from "vitest";
import { getPinProblem } from "./pin-rules";
import { createPinSchema } from "./schemas";

describe("getPinProblem", () => {
  it.each(["000000", "111111", "999999"])("rejects repeated %s", (pin) => {
    expect(getPinProblem(pin)).toBe("repeated");
  });

  it.each([
    "123456",
    "234567",
    "456789",
    "567890",
    "654321",
    "987654",
    "098765",
  ])("rejects sequential %s", (pin) => {
    expect(getPinProblem(pin)).toBe("sequential");
  });

  it.each(["12345", "1234567", "12a456", ""])("rejects malformed %s", (pin) => {
    expect(getPinProblem(pin)).toBe("format");
  });

  it("rejects common patterns", () => {
    expect(getPinProblem("123123")).toBe("common");
  });

  it.each(["482915", "130794", "902817"])("accepts %s", (pin) => {
    expect(getPinProblem(pin)).toBeNull();
  });
});

describe("createPinSchema", () => {
  it("accepts Persian digits and normalizes them", () => {
    const result = createPinSchema.safeParse({
      pin: "۴۸۲۹۱۵",
      confirmPin: "482915",
    });
    expect(result.success && result.data.pin).toBe("482915");
  });

  it("requires a matching confirmation", () => {
    const result = createPinSchema.safeParse({
      pin: "482915",
      confirmPin: "482916",
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual(["confirmPin"]);
  });

  it("rejects trivial PINs", () => {
    expect(
      createPinSchema.safeParse({ pin: "123456", confirmPin: "123456" })
        .success,
    ).toBe(false);
  });
});
