import { describe, expect, it } from "vitest";
import { safeRedirectPath } from "./redirect";

describe("safeRedirectPath", () => {
  it("keeps internal paths with query and hash", () => {
    expect(safeRedirectPath("/checkout/address?step=1#top")).toBe(
      "/checkout/address?step=1#top",
    );
  });

  it.each([
    undefined,
    "",
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "javascript:alert(1)",
    "/auth",
    "/auth?redirect=/x",
  ])("falls back for %s", (value) => {
    expect(safeRedirectPath(value)).toBe("/account");
  });
});
