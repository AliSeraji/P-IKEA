import { describe, expect, it } from "vitest";
import type { RateLimitRule } from "./constants";
import {
  createMemoryRateLimitStore,
  evaluateRateLimit,
  RateLimiter,
} from "./rate-limit";

const perMinute: RateLimitRule = {
  name: "test:minute",
  limit: 1,
  windowMs: 60_000,
};
const perHour: RateLimitRule = {
  name: "test:hour",
  limit: 5,
  windowMs: 3_600_000,
};

describe("evaluateRateLimit", () => {
  it("allows until the limit is reached", () => {
    expect(evaluateRateLimit([], perHour, 0).allowed).toBe(true);
    expect(evaluateRateLimit([1, 2, 3, 4], perHour, 10).allowed).toBe(true);
    expect(evaluateRateLimit([1, 2, 3, 4, 5], perHour, 10).allowed).toBe(false);
  });

  it("ignores events outside the window", () => {
    expect(evaluateRateLimit([0], perMinute, 60_000).allowed).toBe(true);
  });

  it("reports when the oldest relevant event leaves the window", () => {
    expect(evaluateRateLimit([10_000], perMinute, 25_000)).toEqual({
      allowed: false,
      retryAfterMs: 45_000,
    });
  });
});

describe("RateLimiter", () => {
  function setup() {
    let now = 0;
    const limiter = new RateLimiter(createMemoryRateLimitStore(), () => now);
    return { limiter, advance: (ms: number) => (now += ms) };
  }
  const checks = (phone: string) => [
    { rule: perMinute, subject: phone },
    { rule: perHour, subject: phone },
  ];

  it("enforces 1 send per minute and 5 per hour per number", async () => {
    const { limiter, advance } = setup();
    for (let i = 0; i < 5; i++) {
      expect((await limiter.limit(checks("a"))).decision.allowed).toBe(true);
      expect((await limiter.limit(checks("a"))).decision.allowed).toBe(false);
      advance(60_000);
    }
    const blocked = (await limiter.limit(checks("a"))).decision;
    expect(blocked.allowed).toBe(false);
    if (!blocked.allowed)
      expect(blocked.retryAfterMs).toBe(3_600_000 - 5 * 60_000);
  });

  it("keeps subjects independent", async () => {
    const { limiter } = setup();
    await limiter.limit(checks("a"));
    expect((await limiter.limit(checks("b"))).decision.allowed).toBe(true);
  });

  it("does not record hits for rejected requests", async () => {
    const { limiter, advance } = setup();
    await limiter.limit(checks("a"));
    await limiter.limit(checks("a"));
    advance(60_000);
    expect((await limiter.limit(checks("a"))).decision.allowed).toBe(true);
  });

  it("can release hits so a failed send doesn't start the cooldown", async () => {
    const { limiter } = setup();
    const { ids } = await limiter.limit(checks("a"));
    await limiter.release(ids);
    expect((await limiter.limit(checks("a"))).decision.allowed).toBe(true);
  });

  it("reset clears one rule for a subject", async () => {
    const { limiter } = setup();
    await limiter.limit(checks("a"));
    await limiter.reset({ rule: perMinute, subject: "a" });
    expect(
      (await limiter.check([{ rule: perMinute, subject: "a" }])).allowed,
    ).toBe(true);
  });
});
