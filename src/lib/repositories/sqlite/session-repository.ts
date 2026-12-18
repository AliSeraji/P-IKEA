import "server-only";
import { eq, lt } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { sessions } from "@/lib/db/schema";
import type { SessionRepository } from "../auth-types";

export const sqliteSessionRepository: SessionRepository = {
  async create(session) {
    await db.insert(sessions).values(session);
  },
  async find(idHash) {
    return (
      (await db.query.sessions.findFirst({
        where: eq(sessions.idHash, idHash),
      })) ?? null
    );
  },
  async remove(idHash) {
    await db.delete(sessions).where(eq(sessions.idHash, idHash));
  },
  async pruneExpired(before) {
    await db.delete(sessions).where(lt(sessions.expiresAt, before));
  },
};
