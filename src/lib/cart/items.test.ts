import { describe, expect, it } from "vitest";
import products from "@/mocks/products.json";
import type { Product } from "@/types/catalog";
import { resolveCart, summarizeCart, toCartProduct } from "./items";

const mocks = products as Product[];
const lamp: Product = {
  ...mocks[0],
  id: "lamp",
  price: { amount: 1000, compareAtAmount: null },
  variants: [],
  color: { fa: "مشکی", en: "Black" },
  availability: "in_stock",
  stock: 5,
  maxPerOrder: null,
};
const sofa: Product = {
  ...lamp,
  id: "sofa",
  color: null,
  variants: [
    {
      id: "grey",
      sku: "S1",
      name: { fa: "کاناپه خاکستری", en: "Grey sofa" },
      color: { fa: "خاکستری", en: "Grey" },
      size: "200 cm",
      price: { amount: 300, compareAtAmount: null },
      stock: 2,
      images: [],
    },
    {
      id: "red",
      sku: "S2",
      name: { fa: "کاناپه قرمز", en: "Red sofa" },
      color: { fa: "قرمز", en: "Red" },
      size: null,
      price: { amount: 400, compareAtAmount: null },
      stock: 0,
      images: [],
    },
  ],
};
const cartProducts = [lamp, sofa].map(toCartProduct);
const lampLine = { productId: "lamp", variantId: null, quantity: 2 };
const greyLine = { productId: "sofa", variantId: "grey", quantity: 1 };
const redLine = { productId: "sofa", variantId: "red", quantity: 1 };

describe("toCartProduct", () => {
  it("gives every variant its own price, label and limit", () => {
    expect(toCartProduct(sofa).options).toMatchObject([
      { variantId: "grey", label: "خاکستری، ۲۰۰ cm", limit: 2 },
      { variantId: "red", label: "قرمز", limit: 0 },
    ]);
    expect(toCartProduct(lamp).options).toMatchObject([
      { variantId: null, label: "مشکی", limit: 5 },
    ]);
  });

  it("limits by order size and availability", () => {
    const limitOf = (change: Partial<Product>) =>
      toCartProduct({ ...lamp, ...change }).options[0].limit;
    expect(limitOf({ maxPerOrder: 3 })).toBe(3);
    expect(limitOf({ maxPerOrder: 9 })).toBe(5);
    expect(limitOf({ availability: "out_of_stock" })).toBe(0);
  });

  it("works for every product in the shop", () => {
    for (const product of mocks) {
      const { options } = toCartProduct(product);
      expect(options.length).toBeGreaterThan(0);
      expect(options.every(({ image }) => image !== null)).toBe(true);
    }
  });
});

describe("resolveCart", () => {
  it("joins lines with their products and keeps their order", () => {
    const { items, goneLines } = resolveCart(
      [greyLine, lampLine],
      cartProducts,
      [],
    );
    expect(goneLines).toEqual([]);
    expect(items).toMatchObject([
      { line: greyLine, unitPrice: 300, total: 300, status: "available" },
      { line: lampLine, unitPrice: 1000, total: 2000, status: "available" },
    ]);
    expect(new Set(items.map(({ key }) => key)).size).toBe(2);
  });

  it("marks what can't be ordered", () => {
    const { items } = resolveCart(
      [redLine, { ...lampLine, quantity: 6 }, { ...lampLine, quantity: 5 }],
      cartProducts,
      [],
    );
    expect(items.map(({ status }) => status)).toEqual([
      "sold_out",
      "over_limit",
      "available",
    ]);
    expect(items[0].total).toBe(0);
  });

  it("separates products and variants that left the shop from ones not loaded yet", () => {
    const goneVariant = { ...greyLine, variantId: "blue" };
    const goneProduct = { ...lampLine, productId: "old" };
    const notLoaded = { ...lampLine, productId: "new" };
    const { items, goneLines } = resolveCart(
      [goneVariant, goneProduct, notLoaded],
      cartProducts,
      ["old"],
    );
    expect(items).toEqual([]);
    expect(goneLines).toEqual([goneVariant, goneProduct]);
  });
});

describe("summarizeCart", () => {
  it("counts only what can be ordered", () => {
    const { items } = resolveCart(
      [redLine, greyLine, lampLine],
      cartProducts,
      [],
    );
    expect(summarizeCart(items)).toEqual({ count: 3, subtotal: 2300 });
    expect(summarizeCart([])).toEqual({ count: 0, subtotal: 0 });
  });
});
