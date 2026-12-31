import "server-only";
import { randomUUID } from "node:crypto";
import { asc, eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { shippingMethods } from "@/lib/db/schema";
import type { ShippingMethodRepository } from "../shop-types";

export const sqliteShippingMethodRepository: ShippingMethodRepository = {
  list() {
    return db
      .select({
        id: shippingMethods.id,
        title: shippingMethods.title,
        note: shippingMethods.note,
        area: shippingMethods.area,
        provinces: shippingMethods.provinces,
        cities: shippingMethods.cities,
        priceType: shippingMethods.priceType,
        price: shippingMethods.price,
        freeFrom: shippingMethods.freeFrom,
        isActive: shippingMethods.isActive,
      })
      .from(shippingMethods)
      .orderBy(asc(shippingMethods.createdAt));
  },
  async create(method) {
    const now = Date.now();
    await db
      .insert(shippingMethods)
      .values({ ...method, id: randomUUID(), createdAt: now, updatedAt: now });
  },
  async update(id, method) {
    const updated = await db
      .update(shippingMethods)
      .set({ ...method, updatedAt: Date.now() })
      .where(eq(shippingMethods.id, id))
      .returning({ id: shippingMethods.id });
    return updated.length > 0;
  },
  async remove(id) {
    await db.delete(shippingMethods).where(eq(shippingMethods.id, id));
  },
};
