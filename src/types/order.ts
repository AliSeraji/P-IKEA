import type { ImageAsset } from "./catalog";

export const ORDER_STATUSES = [
  "pending_payment",
  "paid",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type AddressDetails = {
  receiverName: string;
  /** E.164 */
  receiverPhone: string;
  province: string;
  city: string;
  street: string;
  plaque: string;
  unit: string | null;
  postalCode: string;
};

export type Address = AddressDetails & { id: string };

export const SHIPPING_AREAS = ["country", "provinces", "cities"] as const;
/** Where a shipping method is offered. */
export type ShippingArea = (typeof SHIPPING_AREAS)[number];

export const SHIPPING_PRICE_TYPES = ["fixed", "on_delivery"] as const;
/** `on_delivery`: the customer pays the carrier, so the shop doesn't know the amount. */
export type ShippingPriceType = (typeof SHIPPING_PRICE_TYPES)[number];

/** Set by the shop's admin. */
export type ShippingMethodDetails = {
  title: string;
  /** For the customer, such as the delivery time. */
  note: string | null;
  area: ShippingArea;
  provinces: string[];
  cities: string[];
  priceType: ShippingPriceType;
  /** Toman. 0 is free. */
  price: number;
  /** Free from this amount of products. */
  freeFrom: number | null;
  isActive: boolean;
};

export type ShippingMethod = ShippingMethodDetails & { id: string };

/** What the customer chose, as it was when they ordered. */
export type OrderShipping = Pick<
  ShippingMethodDetails,
  "title" | "note" | "priceType"
> & { price: number };

export type OrderItem = {
  productId: string;
  variantId: string | null;
  href: string;
  name: string;
  label: string | null;
  image: ImageAsset | null;
  unitPrice: number;
  quantity: number;
};

export type Order = {
  id: string;
  /** For people. The address of the page uses `id`, which can't be guessed. */
  number: number;
  status: OrderStatus;
  items: OrderItem[];
  address: AddressDetails;
  shipping: OrderShipping;
  subtotal: number;
  total: number;
  createdAt: number;
  paidAt: number | null;
};

export type PaymentStatus = "started" | "succeeded" | "failed";

export type Payment = {
  id: string;
  orderId: string;
  provider: string;
  /** The gateway's own name for this payment. */
  reference: string | null;
  /** Toman */
  amount: number;
  status: PaymentStatus;
  /** For the customer, once it is paid. */
  trackingCode: string | null;
};
