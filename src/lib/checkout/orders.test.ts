import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import products from "@/mocks/products.json";
import type { SessionUser } from "@/types/user";

vi.mock("server-only", () => ({}));
vi.stubEnv("DATABASE_URL", "file::memory:");
vi.stubEnv("SESSION_SECRET", "a-secret-that-is-only-for-these-tests");

const { prepareDatabase } = await import("@/lib/db/client");
const { rateLimitStore, userRepository } =
  await import("@/lib/repositories/auth");
const {
  addressRepository,
  cartRepository,
  orderRepository,
  shippingMethodRepository,
} = await import("@/lib/repositories/shop");
const { finishPayment, payOrder, placeOrder } = await import("./orders");
const { testPaymentResult } = await import("./payment/mock-provider");
const { mergeGuestCart } = await import("./cart");

const lamp = products[0];
const lampLine = { productId: lamp.id, variantId: null, quantity: 2 };
const soldOut = products.find(({ stock }) => stock === 0)!;
const SHIPPING = 90_000;
const total = 2 * lamp.price.amount + SHIPPING;

let mina: SessionUser;
let reza: SessionUser;
let addressId = "";
let shippingMethodId = "";

const createUser = (phone: string) =>
  userRepository.create({
    phone,
    firstName: null,
    lastName: null,
    role: "customer",
    pinHash: null,
  });

beforeAll(async () => {
  await prepareDatabase();
  mina = await createUser("+989120000001");
  reza = await createUser("+989120000002");
  const address = await addressRepository.create(mina.id, {
    receiverName: "مینا",
    receiverPhone: mina.phone,
    province: "فارس",
    city: "شیراز",
    street: "خیابان زند",
    plaque: "12",
    unit: null,
    postalCode: "7134567890",
  });
  addressId = address.id;
  await shippingMethodRepository.create({
    title: "پیک",
    note: null,
    area: "cities",
    provinces: [],
    cities: ["شیراز"],
    priceType: "fixed",
    price: SHIPPING,
    freeFrom: null,
    isActive: true,
  });
  shippingMethodId = (await shippingMethodRepository.list())[0].id;
});

beforeEach(async () => {
  const lines = await cartRepository.list(mina.id);
  await cartRepository.save(
    mina.id,
    lines.map((line) => ({ ...line, quantity: 0 })),
  );
  await cartRepository.save(mina.id, [lampLine]);
  await rateLimitStore.clear(`order:user:${mina.id}`);
});

const place = (change = {}, user = mina) =>
  placeOrder(user, {
    addressId,
    shippingMethodId,
    expectedTotal: total,
    ...change,
  });

/** Places the order and returns its payment, as if the customer is at the gateway now. */
async function reachGateway() {
  const result = await place();
  if (!result.ok) throw new Error(result.error);
  const paymentId = result.url.split("/").pop()!;
  const payment = (await orderRepository.findPayment(paymentId))!;
  const answer = (isPaid: boolean) =>
    finishPayment(
      paymentId,
      new URLSearchParams(testPaymentResult(payment.reference!, isPaid)),
    );
  return { payment, answer };
}

describe("placing an order", () => {
  it("copies today's prices, the address and the shipping", async () => {
    const { payment } = await reachGateway();
    expect(payment).toMatchObject({ amount: total, status: "started" });
    const order = await orderRepository.find(mina.id, payment.orderId);
    expect(order).toMatchObject({
      status: "pending_payment",
      subtotal: 2 * lamp.price.amount,
      total,
      address: { city: "شیراز" },
      shipping: { title: "پیک", price: SHIPPING },
      items: [
        {
          productId: lamp.id,
          name: lamp.name.fa,
          unitPrice: lamp.price.amount,
          quantity: 2,
        },
      ],
    });
    expect(order?.address).not.toHaveProperty("id");
  });

  it("refuses a total that differs from its own", async () => {
    expect(await place({ expectedTotal: 1000 })).toMatchObject({
      ok: false,
      isOutdated: true,
    });
  });

  it("refuses an address or a shipping method that can't be used", async () => {
    expect(await place({ addressId: "other" })).toMatchObject({ ok: false });
    expect(await place({ shippingMethodId: "other" })).toMatchObject({
      ok: false,
    });
    await cartRepository.save(reza.id, [lampLine]);
    expect(await place({}, reza)).toMatchObject({ ok: false });
  });

  it("refuses more than the stock, and an empty cart", async () => {
    await cartRepository.save(mina.id, [{ ...lampLine, quantity: 500 }]);
    expect(await place()).toMatchObject({ ok: false, isOutdated: true });
    await cartRepository.save(mina.id, [{ ...lampLine, quantity: 0 }]);
    expect(await place()).toMatchObject({ ok: false, isOutdated: true });
  });

  it("leaves sold out products in the cart", async () => {
    const soldOutLine = {
      productId: soldOut.id,
      variantId: null,
      quantity: 1,
    };
    await cartRepository.save(mina.id, [soldOutLine]);
    const { payment, answer } = await reachGateway();
    const order = await orderRepository.find(mina.id, payment.orderId);
    expect(order?.items).toHaveLength(1);
    await answer(true);
    expect(await cartRepository.list(mina.id)).toEqual([soldOutLine]);
  });

  it("stops someone who orders again and again", async () => {
    const results = [];
    for (let i = 0; i < 11; i++) results.push(await place());
    expect(results.filter(({ ok }) => ok)).toHaveLength(10);
  });
});

describe("paying", () => {
  it("marks the order paid and empties the cart, however often it is repeated", async () => {
    const { payment, answer } = await reachGateway();
    const success = `/checkout/success/${payment.orderId}`;
    expect(await answer(true)).toBe(success);
    await cartRepository.save(mina.id, [lampLine]);
    expect(await answer(true)).toBe(success);
    expect(await answer(false)).toBe(success);
    expect(await cartRepository.list(mina.id)).toEqual([lampLine]);
    const order = await orderRepository.find(mina.id, payment.orderId);
    expect(order?.status).toBe("paid");
  });

  it("keeps the order and the cart when it isn't paid, and can be tried again", async () => {
    const { payment, answer } = await reachGateway();
    const failed = `/checkout/failed/${payment.orderId}`;
    expect(await answer(false)).toBe(failed);
    expect(await answer(true)).toBe(failed);
    expect(await cartRepository.list(mina.id)).toEqual([lampLine]);

    const again = await payOrder(mina, payment.orderId);
    expect(again).toMatchObject({ ok: true });
    expect(await payOrder(reza, payment.orderId)).toMatchObject({ ok: false });
  });

  it("believes no answer that isn't signed for this payment", async () => {
    const first = await reachGateway();
    const second = await reachGateway();
    const forged = new URLSearchParams(
      testPaymentResult(second.payment.reference!, true),
    );
    await finishPayment(first.payment.id, forged);
    await finishPayment(
      second.payment.id,
      new URLSearchParams({ result: "paid" }),
    );
    for (const { payment } of [first, second]) {
      const order = await orderRepository.find(mina.id, payment.orderId);
      expect(order?.status).toBe("pending_payment");
    }
    expect(await finishPayment("unknown", forged)).toBeNull();
  });
});

describe("the cart of a guest who logs in", () => {
  it("is added up to the stock", async () => {
    expect(
      await mergeGuestCart(mina.id, [
        { ...lampLine, quantity: 500 },
        { productId: "gone", variantId: null, quantity: 1 },
      ]),
    ).toEqual([
      { ...lampLine, quantity: lamp.stock },
      { productId: "gone", variantId: null, quantity: 1 },
    ]);
  });
});
