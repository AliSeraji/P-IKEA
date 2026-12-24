import "server-only";
import type { RateLimitStore } from "@/lib/auth/rate-limit";
import type {
  OtpChallengeRepository,
  SessionRepository,
  UserRepository,
} from "./auth-types";
import { sqliteOtpChallengeRepository } from "./sqlite/otp-challenge-repository";
import { sqliteRateLimitStore } from "./sqlite/rate-limit-store";
import { sqliteSessionRepository } from "./sqlite/session-repository";
import { sqliteUserRepository } from "./sqlite/user-repository";

// Separate from the catalog repositories: importing this opens the database.
export const userRepository: UserRepository = sqliteUserRepository;
export const otpChallengeRepository: OtpChallengeRepository =
  sqliteOtpChallengeRepository;
export const sessionRepository: SessionRepository = sqliteSessionRepository;
export const rateLimitStore: RateLimitStore = sqliteRateLimitStore;
