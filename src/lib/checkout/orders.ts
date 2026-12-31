import "server-only";
import { RATE_LIMITS } from "@/lib/auth/constants";
import { RateLimiter } from "@/lib/auth/rate-limit";
import { toPersianDigits } from "@/lib/format";
import { rateLimitStore } from "@/lib/repositories/auth";
import {
  addressRepository,
  cartRepository,
  orderRepository,
  shippingMethodRepository,
} from "@/lib/repositories/shop";
import type { Order } from "@/types/order";
import type { SessionUser } from "@/types/user";
import { toAddressDetails } from "./address";
import { getOrderableCart, type OrderableCart } from "./cart";
import {
  orderFailedPath,
  orderSuccessPath,
  paymentCallbackPath,
} from "./paths";
import { findPaymentProvider, paymentProvider } from "./payment";
import { isOffered, shippingPrice } from "./shipping";

export type CheckoutFailure = {
  ok: false;
  error: string;
  /** What the customer sees is out of date: show the page again. */
  isOutdated?: boolean;
};

export type PayResult = { ok: true; url: string } | CheckoutFailure;

const MESSAGES = {
  changed:
    "سبد خرید یا قیمت یکی از کالاها تغییر کرده است. سفارش را دوباره بررسی کنید.",
  noAddress: "آدرس انتخاب‌شده پیدا نشد. آدرس را دوباره انتخاب کنید.",
  noShipping: "این روش ارسال دیگر در دسترس نیست. روش دیگری را انتخاب کنید.",
  tooMany: "تعداد سفارش‌ها زیاد است. کمی بعد دوباره تلاش کنید.",
  oldOrder:
    "قیمت یا موجودی کالاهای این سفارش تغییر کرده است. لطفاً از سبد خرید دوباره سفارش دهید.",
  notFound: "این سفارش پیدا نشد.",
} as const;

const limiter = new RateLimiter(rateLimitStore);

const isAllowed = async ({ id }: SessionUser) =>
  (await limiter.limit([{ rule: RATE_LIMITS.orderUser, subject: id }])).decision
    .allowed;

/** The order copies what the cart showed. */
export const toOrderItems = ({ items }: OrderableCart): Order["items"] =>
  items.map(({ line, href, name, label, image, unitPrice }) => ({
    ...line,
    href,
    name,
    label,
    image,
    unitPrice,
  }));

/** Opens a payment for the order and returns where to send the customer. */
async function pay(user: SessionUser, order: Order): Promise<PayResult> {
  const payment = await orderRepository.startPayment({
    orderId: order.id,
    provider: paymentProvider.name,
    amount: order.total,
  });
  const started = await paymentProvider
    .start({
      paymentId: payment.id,
      amount: payment.amount,
      description: `سفارش ${toPersianDigits(order.number)}`,
      callbackPath: paymentCallbackPath(payment.id),
      phone: user.phone,
    })
    .catch((error: unknown) => ({ ok: false as const, reason: String(error) }));

  if (!started.ok) {
    console.error(
      `[payment] ${paymentProvider.name} could not start: ${started.reason}`,
    );
    await orderRepository.failPayment(payment.id);
    return { ok: true, url: orderFailedPath(order.id) };
  }
  await orderRepository.setPaymentReference(payment.id, started.reference);
  return { ok: true, url: started.url };
}

export type PlaceOrderInput = {
  addressId: string;
  shippingMethodId: string;
  /** What the customer saw. Only compared: the order is calculated here. */
  expectedTotal: number;
};

export async function placeOrder(
  user: SessionUser,
  { addressId, shippingMethodId, expectedTotal }: PlaceOrderInput,
): Promise<PayResult> {
  const [lines, address, methods] = await Promise.all([
    cartRepository.list(user.id),
    addressRepository.find(user.id, addressId),
    shippingMethodRepository.list(),
  ]);
  if (!address) return { ok: false, error: MESSAGES.noAddress };

  const cart = await getOrderableCart(lines);
  if (!cart) return { ok: false, error: MESSAGES.changed, isOutdated: true };

  const method = methods.find(({ id }) => id === shippingMethodId);
  if (!method || !isOffered(method, address))
    return { ok: false, error: MESSAGES.noShipping, isOutdated: true };

  const price = shippingPrice(method, cart.subtotal);
  const total = cart.subtotal + price;
  if (total !== expectedTotal)
    return { ok: false, error: MESSAGES.changed, isOutdated: true };

  if (!(await isAllowed(user))) return { ok: false, error: MESSAGES.tooMany };

  const order = await orderRepository.create(user.id, {
    items: toOrderItems(cart),
    address: toAddressDetails(address),
    shipping: {
      title: method.title,
      note: method.note,
      priceType: method.priceType,
      price,
    },
    subtotal: cart.subtotal,
    total,
  });
  return pay(user, order);
}

/** Another try for an order that wasn't paid, as long as its products and prices still hold. */
export async function payOrder(
  user: SessionUser,
  orderId: string,
): Promise<PayResult> {
  const order = await orderRepository.find(user.id, orderId);
  if (!order) return { ok: false, error: MESSAGES.notFound };
  if (order.status !== "pending_payment")
    return { ok: true, url: orderSuccessPath(order.id) };

  const today = await getOrderableCart(order.items);
  if (
    today?.items.length !== order.items.length ||
    today.subtotal !== order.subtotal
  )
    return { ok: false, error: MESSAGES.oldOrder };
  if (!(await isAllowed(user))) return { ok: false, error: MESSAGES.tooMany };
  return pay(user, order);
}

/**
 * The customer comes back from the gateway. Returns where to send them, or null for an unknown
 * payment. Safe to repeat: only the first answer counts.
 */
export async function finishPayment(
  paymentId: string,
  params: URLSearchParams,
): Promise<string | null> {
  const payment = await orderRepository.findPayment(paymentId);
  if (!payment) return null;
  const { orderId, amount, reference } = payment;
  const success = orderSuccessPath(orderId);
  const failed = orderFailedPath(orderId);
  if (payment.status !== "started")
    return payment.status === "succeeded" ? success : failed;

  const provider = findPaymentProvider(payment.provider);
  if (!provider || !reference) return failed;
  try {
    const result = await provider.verify({ reference, amount, params });
    if (!result.ok) {
      await orderRepository.failPayment(paymentId);
      return failed;
    }
    await orderRepository.completePayment(paymentId, result.trackingCode);
    return success;
  } catch (error) {
    // The payment stays open: opening the same address again repeats the question.
    console.error(`[payment] ${provider.name} could not verify:`, error);
    return failed;
  }
}
