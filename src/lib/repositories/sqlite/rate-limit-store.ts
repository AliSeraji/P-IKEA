import "server-only";
import { and, eq, gt, inArray, lt } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { rateLimitEvents } from "@/lib/db/schema";
import type { RateLimitStore } from "@/lib/auth/rate-limit";

export const sqliteRateLimitStore: RateLimitStore = {
  async timestampsSince(key, since) {
    const rows = await db
      .select({ createdAt: rateLimitEvents.createdAt })
      .from(rateLimitEvents)
      .where(
        and(eq(rateLimitEvents.key, key), gt(rateLimitEvents.createdAt, since)),
      );
    return rows.map((row) => row.createdAt);
  },
  async add(key, at) {
    const [row] = await db
      .insert(rateLimitEvents)
      .values({ key, createdAt: at })
      .returning({ id: rateLimitEvents.id });
    return row.id;
  },
  async remove(ids) {
    if (ids.length)
      await db.delete(rateLimitEvents).where(inArray(rateLimitEvents.id, ids));
  },
  async clear(key) {
    await db.delete(rateLimitEvents).where(eq(rateLimitEvents.key, key));
  },
  async prune(before) {
    await db
      .delete(rateLimitEvents)
      .where(lt(rateLimitEvents.createdAt, before));
  },
};
