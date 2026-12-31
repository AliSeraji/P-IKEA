import "server-only";
import { randomUUID } from "node:crypto";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { addresses } from "@/lib/db/schema";
import type { AddressRepository } from "../shop-types";

const columns = {
  id: addresses.id,
  receiverName: addresses.receiverName,
  receiverPhone: addresses.receiverPhone,
  province: addresses.province,
  city: addresses.city,
  street: addresses.street,
  plaque: addresses.plaque,
  unit: addresses.unit,
  postalCode: addresses.postalCode,
};

const ownedBy = (userId: string, id: string) =>
  and(eq(addresses.id, id), eq(addresses.userId, userId));

export const sqliteAddressRepository: AddressRepository = {
  list(userId) {
    return db
      .select(columns)
      .from(addresses)
      .where(eq(addresses.userId, userId))
      .orderBy(desc(addresses.updatedAt));
  },
  async find(userId, id) {
    const [address] = await db
      .select(columns)
      .from(addresses)
      .where(ownedBy(userId, id));
    return address ?? null;
  },
  async create(userId, address) {
    const now = Date.now();
    const [created] = await db
      .insert(addresses)
      .values({
        ...address,
        id: randomUUID(),
        userId,
        createdAt: now,
        updatedAt: now,
      })
      .returning(columns);
    return created;
  },
  async update(userId, id, address) {
    const [updated] = await db
      .update(addresses)
      .set({ ...address, updatedAt: Date.now() })
      .where(ownedBy(userId, id))
      .returning(columns);
    return updated ?? null;
  },
};
