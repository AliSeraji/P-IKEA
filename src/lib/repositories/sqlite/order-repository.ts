import "server-only";
import { randomUUID } from "node:crypto";
import { and, asc, desc, eq, inArray, lte, sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { cartLines, orderItems, orders, payments } from "@/lib/db/schema";
import type { Payment } from "@/types/order";
import type { OrderRepository } from "../shop-types";

const FIRST_ORDER_NUMBER = 1001;

const orderColumns = {
  id: orders.id,
  number: orders.number,
  status: orders.status,
  address: orders.address,
  shipping: orders.shipping,
  subtotal: orders.subtotal,
  total: orders.total,
  createdAt: orders.createdAt,
  paidAt: orders.paidAt,
};

const itemColumns = {
  productId: orderItems.productId,
  variantId: orderItems.variantId,
  href: orderItems.href,
  name: orderItems.name,
  label: orderItems.label,
  image: orderItems.image,
  unitPrice: orderItems.unitPrice,
  quantity: orderItems.quantity,
};

const paymentColumns = {
  id: payments.id,
  orderId: payments.orderId,
  provider: payments.provider,
  reference: payments.reference,
  amount: payments.amount,
  status: payments.status,
  trackingCode: payments.trackingCode,
};

const isOpen = (id: string) =>
  and(eq(payments.id, id), eq(payments.status, "started"));

export const sqliteOrderRepository: OrderRepository = {
  async create(userId, { items, ...order }) {
    const id = randomUUID();
    const now = Date.now();
    const [[created]] = await db.batch([
      db
        .insert(orders)
        .values({
          ...order,
          id,
          userId,
          number: sql`(select coalesce(max(number) + 1, ${FIRST_ORDER_NUMBER}) from orders)`,
          status: "pending_payment",
          createdAt: now,
          updatedAt: now,
        })
        .returning(orderColumns),
      db
        .insert(orderItems)
        .values(
          items.map((item, position) => ({ ...item, orderId: id, position })),
        ),
    ]);
    return { ...created, items };
  },
  async find(userId, id) {
    const [order] = await db
      .select(orderColumns)
      .from(orders)
      .where(and(eq(orders.id, id), eq(orders.userId, userId)));
    if (!order) return null;
    const items = await db
      .select(itemColumns)
      .from(orderItems)
      .where(eq(orderItems.orderId, id))
      .orderBy(asc(orderItems.position));
    return { ...order, items };
  },
  list(userId, limit) {
    return db
      .select({
        id: orders.id,
        number: orders.number,
        status: orders.status,
        total: orders.total,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .where(eq(orders.userId, userId))
      .orderBy(desc(orders.number))
      .limit(limit);
  },

  async startPayment(payment) {
    const now = Date.now();
    const [started] = await db
      .insert(payments)
      .values({
        ...payment,
        id: randomUUID(),
        status: "started",
        createdAt: now,
        updatedAt: now,
      })
      .returning(paymentColumns);
    return started;
  },
  async setPaymentReference(id, reference) {
    await db
      .update(payments)
      .set({ reference, updatedAt: Date.now() })
      .where(eq(payments.id, id));
  },
  async findPayment(id): Promise<Payment | null> {
    const [payment] = await db
      .select(paymentColumns)
      .from(payments)
      .where(eq(payments.id, id));
    return payment ?? null;
  },
  async findSucceededPayment(orderId): Promise<Payment | null> {
    const [payment] = await db
      .select(paymentColumns)
      .from(payments)
      .where(
        and(eq(payments.orderId, orderId), eq(payments.status, "succeeded")),
      )
      .orderBy(asc(payments.updatedAt))
      .limit(1);
    return payment ?? null;
  },
  async failPayment(id) {
    const failed = await db
      .update(payments)
      .set({ status: "failed", updatedAt: Date.now() })
      .where(isOpen(id))
      .returning({ id: payments.id });
    return failed.length > 0;
  },
  async completePayment(id, trackingCode) {
    const now = Date.now();
    const orderId = sql`(select ${payments.orderId} from ${payments} where ${payments.id} = ${id} and ${payments.status} = 'succeeded')`;
    const isAwaitingPayment = and(
      eq(orders.id, orderId),
      eq(orders.status, "pending_payment"),
    );
    const ordered = db
      .select({ quantity: sql`sum(${orderItems.quantity})` })
      .from(orderItems)
      .where(
        and(
          eq(orderItems.orderId, orderId),
          eq(orderItems.productId, cartLines.productId),
          sql`coalesce(${orderItems.variantId}, '') = ${cartLines.variantId}`,
        ),
      );
    // Each step looks at what the one before it did. The order becomes paid last, so when this runs
    // again (or the order was paid before) the cart is left alone.
    const [completed] = await db.batch([
      db
        .update(payments)
        .set({ status: "succeeded", trackingCode, updatedAt: now })
        .where(isOpen(id))
        .returning({ id: payments.id }),
      db
        .update(cartLines)
        .set({
          quantity: sql`${cartLines.quantity} - coalesce(${ordered}, 0)`,
        })
        .where(
          inArray(
            cartLines.userId,
            db
              .select({ userId: orders.userId })
              .from(orders)
              .where(isAwaitingPayment),
          ),
        ),
      db.delete(cartLines).where(lte(cartLines.quantity, 0)),
      db
        .update(orders)
        .set({ status: "paid", paidAt: now, updatedAt: now })
        .where(isAwaitingPayment),
    ]);
    return completed.length > 0;
  },
};
