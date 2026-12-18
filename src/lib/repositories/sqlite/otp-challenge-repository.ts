import "server-only";
import { and, desc, eq, isNull, lt, sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { otpChallenges } from "@/lib/db/schema";
import type { OtpChallengeRepository } from "../auth-types";

export const sqliteOtpChallengeRepository: OtpChallengeRepository = {
  async replace(challenge) {
    await db.batch([
      db.delete(otpChallenges).where(eq(otpChallenges.phone, challenge.phone)),
      db.insert(otpChallenges).values(challenge),
    ]);
  },
  async findLatest(phone) {
    return (
      (await db.query.otpChallenges.findFirst({
        where: eq(otpChallenges.phone, phone),
        orderBy: desc(otpChallenges.createdAt),
      })) ?? null
    );
  },
  async recordAttempt(id, maxAttempts) {
    const [row] = await db
      .update(otpChallenges)
      .set({ attempts: sql`${otpChallenges.attempts} + 1` })
      .where(
        and(eq(otpChallenges.id, id), lt(otpChallenges.attempts, maxAttempts)),
      )
      .returning({ attempts: otpChallenges.attempts });
    return row?.attempts ?? null;
  },
  async consume(id, at) {
    const rows = await db
      .update(otpChallenges)
      .set({ consumedAt: at })
      .where(and(eq(otpChallenges.id, id), isNull(otpChallenges.consumedAt)))
      .returning({ id: otpChallenges.id });
    return rows.length === 1;
  },
  async remove(id) {
    await db.delete(otpChallenges).where(eq(otpChallenges.id, id));
  },
  async pruneExpired(before) {
    await db.delete(otpChallenges).where(lt(otpChallenges.expiresAt, before));
  },
};
