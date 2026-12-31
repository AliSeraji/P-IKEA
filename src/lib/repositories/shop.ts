import "server-only";
import type {
  AddressRepository,
  CartRepository,
  OrderRepository,
  ShippingMethodRepository,
} from "./shop-types";
import { sqliteAddressRepository } from "./sqlite/address-repository";
import { sqliteCartRepository } from "./sqlite/cart-repository";
import { sqliteOrderRepository } from "./sqlite/order-repository";
import { sqliteShippingMethodRepository } from "./sqlite/shipping-method-repository";

// Like `auth.ts`: importing this opens the database.
export const cartRepository: CartRepository = sqliteCartRepository;
export const addressRepository: AddressRepository = sqliteAddressRepository;
export const shippingMethodRepository: ShippingMethodRepository =
  sqliteShippingMethodRepository;
export const orderRepository: OrderRepository = sqliteOrderRepository;
