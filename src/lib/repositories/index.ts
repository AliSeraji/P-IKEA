import "server-only";
import { mockCategoryRepository } from "./mock/category-repository";
import { mockProductRepository } from "./mock/product-repository";
import { sqliteOtpChallengeRepository } from "./sqlite/otp-challenge-repository";
import { sqliteRateLimitStore } from "./sqlite/rate-limit-store";
import { sqliteSessionRepository } from "./sqlite/session-repository";
import { sqliteUserRepository } from "./sqlite/user-repository";
import type {
  OtpChallengeRepository,
  SessionRepository,
  UserRepository,
} from "./auth-types";
import type { CategoryRepository, ProductRepository } from "./types";
import type { RateLimitStore } from "@/lib/auth/rate-limit";

export const categoryRepository: CategoryRepository = mockCategoryRepository;
export const productRepository: ProductRepository = mockProductRepository;
export const userRepository: UserRepository = sqliteUserRepository;
export const otpChallengeRepository: OtpChallengeRepository =
  sqliteOtpChallengeRepository;
export const sessionRepository: SessionRepository = sqliteSessionRepository;
export const rateLimitStore: RateLimitStore = sqliteRateLimitStore;
