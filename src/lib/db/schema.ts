import {
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";
import type { ImageAsset } from "@/types/catalog";
import {
  type AddressDetails,
  ORDER_STATUSES,
  type OrderShipping,
  SHIPPING_AREAS,
  SHIPPING_PRICE_TYPES,
} from "@/types/order";

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  phone: text("phone").notNull().unique(),
  firstName: text("first_name"),
  lastName: text("last_name"),
  role: text("role", { enum: ["customer", "admin"] })
    .notNull()
    .default("customer"),
  pinHash: text("pin_hash"),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
});

export const otpChallenges = sqliteTable(
  "otp_challenges",
  {
    id: text("id").primaryKey(),
    phone: text("phone").notNull(),
    codeHash: text("code_hash").notNull(),
    attempts: integer("attempts").notNull().default(0),
    expiresAt: integer("expires_at").notNull(),
    consumedAt: integer("consumed_at"),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [index("otp_challenges_phone_idx").on(table.phone)],
);

export const sessions = sqliteTable(
  "sessions",
  {
    idHash: text("id_hash").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: integer("expires_at").notNull(),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [index("sessions_user_idx").on(table.userId)],
);

export const rateLimitEvents = sqliteTable(
  "rate_limit_events",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    key: text("key").notNull(),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [index("rate_limit_key_time_idx").on(table.key, table.createdAt)],
);

export const cartLines = sqliteTable(
  "cart_lines",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    productId: text("product_id").notNull(),
    /** Empty for a product without variants: SQLite never sees two nulls in a key as equal. */
    variantId: text("variant_id").notNull().default(""),
    quantity: integer("quantity").notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.productId, table.variantId] }),
  ],
);

export const addresses = sqliteTable(
  "addresses",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    receiverName: text("receiver_name").notNull(),
    receiverPhone: text("receiver_phone").notNull(),
    province: text("province").notNull(),
    city: text("city").notNull(),
    street: text("street").notNull(),
    plaque: text("plaque").notNull(),
    unit: text("unit"),
    postalCode: text("postal_code").notNull(),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (table) => [index("addresses_user_idx").on(table.userId)],
);

export const shippingMethods = sqliteTable("shipping_methods", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  note: text("note"),
  area: text("area", { enum: SHIPPING_AREAS }).notNull(),
  provinces: text("provinces", { mode: "json" }).$type<string[]>().notNull(),
  cities: text("cities", { mode: "json" }).$type<string[]>().notNull(),
  priceType: text("price_type", { enum: SHIPPING_PRICE_TYPES }).notNull(),
  price: integer("price").notNull(),
  freeFrom: integer("free_from"),
  isActive: integer("is_active", { mode: "boolean" }).notNull(),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
});

/** Names, prices, address and shipping are copies from the moment of ordering. */
export const orders = sqliteTable(
  "orders",
  {
    id: text("id").primaryKey(),
    number: integer("number").notNull().unique(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    status: text("status", { enum: ORDER_STATUSES }).notNull(),
    address: text("address", { mode: "json" })
      .$type<AddressDetails>()
      .notNull(),
    shipping: text("shipping", { mode: "json" })
      .$type<OrderShipping>()
      .notNull(),
    subtotal: integer("subtotal").notNull(),
    total: integer("total").notNull(),
    createdAt: integer("created_at").notNull(),
    paidAt: integer("paid_at"),
    updatedAt: integer("updated_at").notNull(),
  },
  (table) => [index("orders_user_time_idx").on(table.userId, table.createdAt)],
);

export const orderItems = sqliteTable(
  "order_items",
  {
    orderId: text("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    productId: text("product_id").notNull(),
    variantId: text("variant_id"),
    href: text("href").notNull(),
    name: text("name").notNull(),
    label: text("label"),
    image: text("image", { mode: "json" }).$type<ImageAsset>(),
    unitPrice: integer("unit_price").notNull(),
    quantity: integer("quantity").notNull(),
  },
  (table) => [primaryKey({ columns: [table.orderId, table.position] })],
);

export const payments = sqliteTable(
  "payments",
  {
    id: text("id").primaryKey(),
    orderId: text("order_id")
      .notNull()
      .references(() => orders.id),
    provider: text("provider").notNull(),
    reference: text("reference"),
    amount: integer("amount").notNull(),
    status: text("status", {
      enum: ["started", "succeeded", "failed"],
    }).notNull(),
    trackingCode: text("tracking_code"),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (table) => [index("payments_order_idx").on(table.orderId)],
);
