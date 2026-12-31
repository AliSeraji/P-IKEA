import { describe, expect, it } from "vitest";
import type { ShippingMethod } from "@/types/order";
import {
  formatShippingPrice,
  isOffered,
  offeredMethods,
  shippingPrice,
} from "./shipping";

const country: ShippingMethod = {
  id: "country",
  title: "پست",
  note: null,
  area: "country",
  provinces: [],
  cities: [],
  priceType: "fixed",
  price: 300,
  freeFrom: null,
  isActive: true,
};
const fars: ShippingMethod = {
  ...country,
  id: "fars",
  area: "provinces",
  provinces: ["فارس", "بوشهر"],
  price: 200,
};
const shiraz: ShippingMethod = {
  ...country,
  id: "shiraz",
  area: "cities",
  cities: ["شیراز", "مرودشت"],
  price: 100,
  freeFrom: 1000,
};
const carrier: ShippingMethod = {
  ...country,
  id: "carrier",
  priceType: "on_delivery",
  price: 0,
};
const inShiraz = { province: "فارس", city: "شیراز" };
const inTehran = { province: "تهران", city: "تهران" };

describe("shipping areas", () => {
  it("offers a method only in its area", () => {
    expect(isOffered(country, inTehran)).toBe(true);
    expect(isOffered(fars, inTehran)).toBe(false);
    expect(isOffered(fars, { province: "بوشهر", city: "بوشهر" })).toBe(true);
    expect(isOffered(shiraz, inShiraz)).toBe(true);
    expect(isOffered(shiraz, { province: "فارس", city: "فسا" })).toBe(false);
  });

  it("knows a city in the spellings that people type", () => {
    for (const city of ["شيراز", " شیراز ", "شهر شیراز"])
      expect(isOffered(shiraz, { province: "فارس", city })).toBe(true);
    const shahrekord = { ...shiraz, cities: ["شهرکرد"] };
    const province = "چهارمحال و بختیاری";
    expect(isOffered(shahrekord, { province, city: "شهر کرد" })).toBe(true);
  });

  it("never offers a method that is switched off", () => {
    expect(isOffered({ ...country, isActive: false }, inShiraz)).toBe(false);
  });
});

describe("shipping prices", () => {
  it("is free from the amount that the admin set", () => {
    expect(shippingPrice(shiraz, 999)).toBe(100);
    expect(shippingPrice(shiraz, 1000)).toBe(0);
    expect(shippingPrice(country, 1_000_000)).toBe(300);
  });

  it("adds nothing when the customer pays the carrier", () => {
    expect(shippingPrice({ ...carrier, price: 500 }, 10)).toBe(0);
  });

  it("puts the cheapest first and an unknown price last", () => {
    const ids = (subtotal: number) =>
      offeredMethods([carrier, country, fars, shiraz], inShiraz, subtotal).map(
        ({ id }) => id,
      );
    expect(ids(10)).toEqual(["shiraz", "fars", "country", "carrier"]);
  });

  it("has words for free and unknown prices", () => {
    expect(formatShippingPrice("fixed", 0)).toBe("رایگان");
    expect(formatShippingPrice("on_delivery", 0)).toBe("پس‌کرایه");
    expect(formatShippingPrice("fixed", 1500)).toBe("۱٬۵۰۰ تومان");
  });
});
