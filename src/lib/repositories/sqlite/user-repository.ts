import "server-only";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { users } from "@/lib/db/schema";
import type { UserRepository } from "../auth-types";

export const sqliteUserRepository: UserRepository = {
  async findById(id) {
    return (
      (await db.query.users.findFirst({ where: eq(users.id, id) })) ?? null
    );
  },
  async findByPhone(phone) {
    return (
      (await db.query.users.findFirst({ where: eq(users.phone, phone) })) ??
      null
    );
  },
  async create(user) {
    const now = Date.now();
    const [created] = await db
      .insert(users)
      .values({ ...user, id: randomUUID(), createdAt: now, updatedAt: now })
      .returning();
    return created;
  },
  async update(id, changes) {
    const [updated] = await db
      .update(users)
      .set({ ...changes, updatedAt: Date.now() })
      .where(eq(users.id, id))
      .returning();
    return updated ?? null;
  },
};
