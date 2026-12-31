import { describe, expect, it } from "vitest";
import {
  type AddressInput,
  addressSchema,
  type ShippingMethodInput,
  shippingMethodSchema,
} from "./schemas";

const address: AddressInput = {
  receiverName: " مینا رضایی ",
  receiverPhone: "۰۹۱۲۰۰۰۰۰۰۰",
  province: "فارس",
  city: "شیراز",
  street: "خیابان زند، کوچه ۵",
  plaque: "۱۲",
  unit: " ",
  postalCode: "۷۱۳۴۵-۶۷۸۹۰",
};

const problemOf = (change: Partial<AddressInput>) =>
  addressSchema.safeParse({ ...address, ...change }).error?.issues[0]?.path[0];

describe("address", () => {
  it("accepts Persian digits and tidies the text", () => {
    expect(addressSchema.parse(address)).toEqual({
      receiverName: "مینا رضایی",
      receiverPhone: "+989120000000",
      province: "فارس",
      city: "شیراز",
      street: "خیابان زند، کوچه 5",
      plaque: "12",
      unit: null,
      postalCode: "7134567890",
    });
  });

  it("names the field that is wrong", () => {
    expect(problemOf({ receiverName: " " })).toBe("receiverName");
    expect(problemOf({ receiverPhone: "0711234567" })).toBe("receiverPhone");
    expect(problemOf({ province: "شیراز" })).toBe("province");
    expect(problemOf({ street: "زند" })).toBe("street");
    expect(problemOf({ plaque: "" })).toBe("plaque");
  });

  it("wants a postal code of ten digits that can exist", () => {
    for (const postalCode of ["713456789", "0134567890", "1111111111", "abc"])
      expect(problemOf({ postalCode })).toBe("postalCode");
  });
});

const method: ShippingMethodInput = {
  title: "پیک",
  note: "",
  area: "cities",
  provinces: ["فارس"],
  cities: "شیراز، مرودشت , شیراز،",
  priceType: "fixed",
  price: 90_000,
  freeFrom: 5_000_000,
  isActive: true,
};

const methodProblem = (change: Partial<ShippingMethodInput>) =>
  shippingMethodSchema.safeParse({ ...method, ...change }).error?.issues[0]
    ?.path[0];

describe("shipping method", () => {
  it("reads the cities and drops what doesn't belong to the choices", () => {
    expect(shippingMethodSchema.parse(method)).toEqual({
      ...method,
      note: null,
      provinces: [],
      cities: ["شیراز", "مرودشت"],
    });
    expect(
      shippingMethodSchema.parse({ ...method, priceType: "on_delivery" }),
    ).toMatchObject({ price: 0, freeFrom: null });
  });

  it("asks for what the choices need", () => {
    expect(methodProblem({ cities: " ، " })).toBe("cities");
    expect(methodProblem({ area: "provinces", provinces: [] })).toBe(
      "provinces",
    );
    expect(methodProblem({ price: null })).toBe("price");
    expect(methodProblem({ price: 0 })).toBeUndefined();
    expect(methodProblem({ price: -5 })).toBe("price");
    expect(
      methodProblem({ price: null, priceType: "on_delivery" }),
    ).toBeUndefined();
    expect(methodProblem({ area: "country", cities: "" })).toBeUndefined();
  });
});
