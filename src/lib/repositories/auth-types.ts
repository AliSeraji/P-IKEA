import type { UserRole } from "@/types/user";

export type UserRecord = {
  id: string;
  phone: string;
  firstName: string | null;
  lastName: string | null;
  role: UserRole;
  pinHash: string | null;
  createdAt: number;
  updatedAt: number;
};

export type NewUser = Pick<
  UserRecord,
  "phone" | "firstName" | "lastName" | "role" | "pinHash"
>;

export interface UserRepository {
  findById(id: string): Promise<UserRecord | null>;
  findByPhone(phone: string): Promise<UserRecord | null>;
  create(user: NewUser): Promise<UserRecord>;
  update(
    id: string,
    changes: Partial<
      Pick<UserRecord, "firstName" | "lastName" | "role" | "pinHash">
    >,
  ): Promise<UserRecord | null>;
}

export type OtpChallengeRecord = {
  id: string;
  phone: string;
  codeHash: string;
  attempts: number;
  expiresAt: number;
  consumedAt: number | null;
  createdAt: number;
};

export interface OtpChallengeRepository {
  /** Stores a new challenge and invalidates every earlier one for the phone. */
  replace(
    challenge: Omit<OtpChallengeRecord, "attempts" | "consumedAt">,
  ): Promise<void>;
  findLatest(phone: string): Promise<OtpChallengeRecord | null>;
  /** Atomically counts an attempt; returns the new count, or null if the attempt limit was already reached. */
  recordAttempt(id: string, maxAttempts: number): Promise<number | null>;
  /** Marks the challenge used; false if it was already consumed (lost a race). */
  consume(id: string, at: number): Promise<boolean>;
  remove(id: string): Promise<void>;
  pruneExpired(before: number): Promise<void>;
}

export type SessionRecord = {
  idHash: string;
  userId: string;
  expiresAt: number;
  createdAt: number;
};

export interface SessionRepository {
  create(session: SessionRecord): Promise<void>;
  find(idHash: string): Promise<SessionRecord | null>;
  remove(idHash: string): Promise<void>;
  pruneExpired(before: number): Promise<void>;
}
