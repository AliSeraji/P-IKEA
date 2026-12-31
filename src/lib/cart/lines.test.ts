import { describe, expect, it } from "vitest";
import {
  addLine,
  changedLines,
  countItems,
  getLineQuantity,
  removeLines,
  restoreLine,
  setLineQuantity,
  subtractLines,
} from "./lines";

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

  it("removes several lines, and only the variant that was meant", () => {
    const grey = { ...chair, variantId: "v2" };
    const lamp = { ...chair, productId: "p2" };
    expect(removeLines([chair, grey, lamp], [chair, lamp])).toEqual([grey]);
  });

  it("puts a removed line back in its place, and never twice", () => {
    const lines = ["a", "b"].map((productId) => ({ ...chair, productId }));
    expect(restoreLine(lines, chair, 1)).toEqual([lines[0], chair, lines[1]]);
    const again = [{ ...chair, quantity: 5 }];
    expect(restoreLine(again, chair, 0)).toBe(again);
  });

  it("reads the quantity of one product and variant", () => {
    const lines = [{ ...chair, quantity: 3 }];
    expect(getLineQuantity(lines, chair)).toBe(3);
    expect(getLineQuantity(lines, { ...chair, variantId: "v2" })).toBe(0);
  });

  it("subtracts lines", () => {
    const lamp = { ...chair, productId: "p2", quantity: 3 };
    expect(
      subtractLines([chair, lamp], [chair, { ...lamp, quantity: 1 }]),
    ).toEqual([{ ...lamp, quantity: 2 }]);
  });

  it("finds what changed between two carts", () => {
    const lamp = { ...chair, productId: "p2" };
    const rug = { ...chair, productId: "p3" };
    const more = { ...lamp, quantity: 4 };
    expect(changedLines([chair, lamp], [more, rug])).toEqual([
      more,
      rug,
      { ...chair, quantity: 0 },
    ]);
    expect(changedLines([chair, lamp], [lamp, chair])).toEqual([]);
  });

  it("counts items", () => {
    expect(
      countItems([chair, { ...chair, variantId: null, quantity: 3 }]),
    ).toBe(4);
  });
});
