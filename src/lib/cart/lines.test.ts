import { describe, expect, it } from "vitest";
import { addLine, countItems, getLineQuantity, setLineQuantity } from "./lines";

const chair = { productId: "p1", variantId: "v1", quantity: 1 };

describe("cart lines", () => {
  it("appends new product/variant combinations", () => {
    const lines = addLine(addLine([], chair), { ...chair, variantId: "v2" });
    expect(lines).toHaveLength(2);
  });

  it("adds quantities for the same product and variant", () => {
    const lines = addLine([chair], { ...chair, quantity: 2 });
    expect(lines).toEqual([{ ...chair, quantity: 3 }]);
  });

  it("removes a line when quantity drops to zero", () => {
    expect(setLineQuantity([chair], chair, 0)).toEqual([]);
    expect(setLineQuantity([chair], chair, 4)).toEqual([
      { ...chair, quantity: 4 },
    ]);
  });

  it("reads the quantity of one product and variant", () => {
    const lines = [{ ...chair, quantity: 3 }];
    expect(getLineQuantity(lines, chair)).toBe(3);
    expect(getLineQuantity(lines, { ...chair, variantId: "v2" })).toBe(0);
  });

  it("counts items", () => {
    expect(
      countItems([chair, { ...chair, variantId: null, quantity: 3 }]),
    ).toBe(4);
  });
});
