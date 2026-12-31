import { beforeAll, describe, expect, it, vi } from "vitest";
import type { AddressDetails, OrderItem } from "@/types/order";

vi.mock("server-only", () => ({}));

// A real database, in memory. The repositories read its address when they are imported.
vi.stubEnv("DATABASE_URL", "file::memory:");
const { prepareDatabase } = await import("@/lib/db/client");
const { userRepository } = await import("../auth");
const {
  addressRepository,
  cartRepository,
  orderRepository,
  shippingMethodRepository,
} = await import("../shop");

const address: AddressDetails = {
  receiverName: "مینا",
  receiverPhone: "+989120000000",
  province: "فارس",
  city: "شیراز",
  street: "خیابان زند",
  plaque: "12",
  unit: null,
  postalCode: "7134567890",
};
const item: OrderItem = {
  productId: "lamp",
  variantId: null,
  href: "/products/lamp",
  name: "چراغ",
  label: null,
  image: null,
  unitPrice: 100,
  quantity: 2,
};
const newOrder = {
  items: [item, { ...item, productId: "sofa", variantId: "grey", quantity: 1 }],
  address,
  shipping: {
    title: "پیک",
    note: null,
    priceType: "fixed" as const,
    price: 50,
  },
  subtotal: 300,
  total: 350,
};

let mina = "";
let reza = "";

beforeAll(async () => {
  await prepareDatabase();
  const create = async (phone: string) => {
    const user = await userRepository.create({
      phone,
      firstName: null,
      lastName: null,
      role: "customer",
      pinHash: null,
    });
    return user.id;
  };
  mina = await create("+989120000001");
  reza = await create("+989120000002");
});

describe("cart of an account", () => {
  const lamp = { productId: "lamp", variantId: null, quantity: 1 };
  const sofa = { productId: "sofa", variantId: "grey", quantity: 1 };

  it("saves, changes and removes lines, in the order they were added", async () => {
    await cartRepository.save(mina, [lamp, sofa]);
    await cartRepository.save(mina, [{ ...lamp, quantity: 3 }]);
    expect(await cartRepository.list(mina)).toEqual([
      { ...lamp, quantity: 3 },
      sofa,
    ]);
    await cartRepository.save(mina, [{ ...sofa, quantity: 0 }]);
    expect(await cartRepository.list(mina)).toEqual([{ ...lamp, quantity: 3 }]);
    expect(await cartRepository.list(reza)).toEqual([]);
  });

  it("takes in a guest cart: adds up, stops at the limit and loses nothing", async () => {
    await cartRepository.save(reza, [lamp]);
    const rug = { productId: "rug", variantId: null, quantity: 4 };
    const old = { productId: "old", variantId: null, quantity: 2 };
    const cup = { productId: "cup", variantId: null, quantity: 9 };
    await cartRepository.merge(reza, [
      { ...lamp, quantity: 2, limit: 11 },
      { ...sofa, limit: 5 },
      { ...rug, limit: 0 },
      { ...old, limit: null },
      { ...cup, limit: 6 },
    ]);
    expect(await cartRepository.list(reza)).toEqual([
      { ...lamp, quantity: 3 },
      sofa,
      { ...rug, quantity: 1 },
      old,
      { ...cup, quantity: 6 },
    ]);
    await cartRepository.merge(reza, [{ ...lamp, quantity: 99, limit: 11 }]);
    expect((await cartRepository.list(reza))[0].quantity).toBe(11);
  });

  it("loses nothing when several changes come at once", async () => {
    const pen = { productId: "pen", variantId: null, quantity: 1 };
    await Promise.all(
      Array.from({ length: 5 }, () =>
        cartRepository.merge(reza, [{ ...pen, limit: 99 }]),
      ),
    );
    expect(await cartRepository.list(reza)).toContainEqual({
      ...pen,
      quantity: 5,
    });
  });
});

describe("addresses", () => {
  it("belong to one user", async () => {
    const saved = await addressRepository.create(mina, address);
    expect(await addressRepository.find(mina, saved.id)).toEqual(saved);
    expect(await addressRepository.find(reza, saved.id)).toBeNull();
    expect(
      await addressRepository.update(reza, saved.id, {
        ...address,
        city: "فسا",
      }),
    ).toBeNull();
    expect(await addressRepository.list(reza)).toEqual([]);
    expect(await addressRepository.list(mina)).toEqual([saved]);
  });
});

describe("shipping methods", () => {
  it("are created, changed and removed", async () => {
    await shippingMethodRepository.create({
      title: "پیک",
      note: null,
      area: "cities",
      provinces: [],
      cities: ["شیراز"],
      priceType: "fixed",
      price: 100,
      freeFrom: null,
      isActive: true,
    });
    const [method] = await shippingMethodRepository.list();
    expect(method.cities).toEqual(["شیراز"]);
    expect(
      await shippingMethodRepository.update(method.id, { isActive: false }),
    ).toBe(true);
    expect((await shippingMethodRepository.list())[0]).toEqual({
      ...method,
      isActive: false,
    });
    await shippingMethodRepository.remove(method.id);
    expect(await shippingMethodRepository.list()).toEqual([]);
    expect(await shippingMethodRepository.update(method.id, {})).toBe(false);
  });
});

describe("orders", () => {
  it("get their own numbers, also when they come at once", async () => {
    const created = await Promise.all(
      Array.from({ length: 4 }, () => orderRepository.create(reza, newOrder)),
    );
    expect(created.map(({ number }) => number).sort()).toEqual([
      1001, 1002, 1003, 1004,
    ]);
    const latest = await orderRepository.list(reza, 2);
    expect(latest.map(({ number }) => number)).toEqual([1004, 1003]);
  });

  it("are only visible to the person who ordered", async () => {
    const order = await orderRepository.create(mina, newOrder);
    expect(order.status).toBe("pending_payment");
    expect(await orderRepository.find(mina, order.id)).toEqual(order);
    expect(await orderRepository.find(reza, order.id)).toBeNull();
    expect(await orderRepository.list(mina, 9)).toHaveLength(1);
  });

  it("are paid once, and only then leave the cart", async () => {
    await cartRepository.save(mina, [
      { productId: "lamp", variantId: null, quantity: 3 },
      { productId: "sofa", variantId: "grey", quantity: 1 },
      { productId: "rug", variantId: null, quantity: 1 },
    ]);
    const { id: orderId } = await orderRepository.create(mina, newOrder);
    const start = () =>
      orderRepository.startPayment({ orderId, provider: "mock", amount: 350 });

    const refused = await start();
    expect(await orderRepository.failPayment(refused.id)).toBe(true);
    expect(await orderRepository.completePayment(refused.id, "T0")).toBe(false);
    expect((await orderRepository.find(mina, orderId))?.status).toBe(
      "pending_payment",
    );
    expect(await cartRepository.list(mina)).toHaveLength(3);

    const payment = await start();
    const answers = await Promise.all(
      ["T1", "T2"].map((code) =>
        orderRepository.completePayment(payment.id, code),
      ),
    );
    expect(answers.sort()).toEqual([false, true]);
    const paid = await orderRepository.find(mina, orderId);
    expect(paid?.status).toBe("paid");
    expect(paid?.paidAt).toBeTypeOf("number");
    expect(await orderRepository.findSucceededPayment(orderId)).toMatchObject({
      id: payment.id,
      status: "succeeded",
    });
    expect(await orderRepository.failPayment(payment.id)).toBe(false);
    expect(await cartRepository.list(mina)).toEqual([
      { productId: "lamp", variantId: null, quantity: 1 },
      { productId: "rug", variantId: null, quantity: 1 },
    ]);
    // The cart of someone else has the same products and stays as it is.
    expect(await cartRepository.list(reza)).toContainEqual({
      productId: "lamp",
      variantId: null,
      quantity: 11,
    });
  });
});
