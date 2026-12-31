import type { CartLine } from "@/types/cart";
import type {
  Address,
  AddressDetails,
  Order,
  Payment,
  ShippingMethod,
  ShippingMethodDetails,
} from "@/types/order";

// Everything of one customer is asked for with their user id: nobody can reach another's data.

/** `limit: null`: the shop no longer has it. */
export type LimitedCartLine = CartLine & { limit: number | null };

export interface CartRepository {
  list(userId: string): Promise<CartLine[]>;
  /** Saves these quantities and leaves the other lines alone. 0 removes a line. */
  save(userId: string, lines: CartLine[]): Promise<void>;
  /**
   * Adds the cart of a guest. Quantities of the same product and variant are added up, to the limit
   * of one order. Nothing is ever lost: a sold out product stays, as one piece.
   */
  merge(userId: string, lines: LimitedCartLine[]): Promise<void>;
}

export interface AddressRepository {
  /** The one that was added or changed last comes first. */
  list(userId: string): Promise<Address[]>;
  find(userId: string, id: string): Promise<Address | null>;
  create(userId: string, address: AddressDetails): Promise<Address>;
  /** Null when the user has no such address. */
  update(
    userId: string,
    id: string,
    address: AddressDetails,
  ): Promise<Address | null>;
}

export interface ShippingMethodRepository {
  list(): Promise<ShippingMethod[]>;
  create(method: ShippingMethodDetails): Promise<void>;
  /** False when it no longer exists. */
  update(id: string, method: Partial<ShippingMethodDetails>): Promise<boolean>;
  remove(id: string): Promise<void>;
}

export type NewOrder = Pick<
  Order,
  "items" | "address" | "shipping" | "subtotal" | "total"
>;

export type OrderOverview = Pick<
  Order,
  "id" | "number" | "status" | "total" | "createdAt"
>;

export interface OrderRepository {
  /** Saves the order as `pending_payment` with the next number. */
  create(userId: string, order: NewOrder): Promise<Order>;
  find(userId: string, id: string): Promise<Order | null>;
  /** Newest first. */
  list(userId: string, limit: number): Promise<OrderOverview[]>;

  startPayment(
    payment: Pick<Payment, "orderId" | "provider" | "amount">,
  ): Promise<Payment>;
  setPaymentReference(id: string, reference: string): Promise<void>;
  findPayment(id: string): Promise<Payment | null>;
  /** The payment that was made for this order. */
  findSucceededPayment(orderId: string): Promise<Payment | null>;
  /** False when the payment already has a result. */
  failPayment(id: string): Promise<boolean>;
  /**
   * In one step: the payment has succeeded, the order is paid and its products leave the cart.
   * False when the payment already has a result, so a repeated call changes nothing.
   */
  completePayment(id: string, trackingCode: string): Promise<boolean>;
}
