import type { RateLimitRule } from "./constants";

export type RateLimitDecision =
  { allowed: true } | { allowed: false; retryAfterMs: number };

/** Sliding-window decision from the timestamps already recorded for a key. */
export function evaluateRateLimit(
  timestamps: readonly number[],
  rule: RateLimitRule,
  now: number,
): RateLimitDecision {
  const windowStart = now - rule.windowMs;
  const inWindow = timestamps
    .filter((at) => at > windowStart)
    .sort((a, b) => a - b);
  if (inWindow.length < rule.limit) return { allowed: true };
  const unblockAt = inWindow[inWindow.length - rule.limit] + rule.windowMs;
  return { allowed: false, retryAfterMs: Math.max(unblockAt - now, 0) };
}

export interface RateLimitStore {
  timestampsSince(key: string, since: number): Promise<number[]>;
  add(key: string, at: number): Promise<number>;
  remove(ids: number[]): Promise<void>;
  clear(key: string): Promise<void>;
  prune(before: number): Promise<void>;
}

export type RateLimitCheck = { rule: RateLimitRule; subject: string };

export const rateLimitKey = ({ rule, subject }: RateLimitCheck) =>
  `${rule.name}:${subject}`;

export class RateLimiter {
  constructor(
    private readonly store: RateLimitStore,
    private readonly now: () => number = Date.now,
  ) {}

  /** Checks every rule; returns the longest wait if any is exhausted. */
  async check(checks: readonly RateLimitCheck[]): Promise<RateLimitDecision> {
    const now = this.now();
    let retryAfterMs = 0;
    for (const check of checks) {
      const timestamps = await this.store.timestampsSince(
        rateLimitKey(check),
        now - check.rule.windowMs,
      );
      const decision = evaluateRateLimit(timestamps, check.rule, now);
      if (!decision.allowed)
        retryAfterMs = Math.max(retryAfterMs, decision.retryAfterMs);
    }
    return retryAfterMs > 0
      ? { allowed: false, retryAfterMs }
      : { allowed: true };
  }

  /** Records one hit per rule and returns the event ids, so a failed operation can release them. */
  async consume(checks: readonly RateLimitCheck[]): Promise<number[]> {
    const now = this.now();
    return Promise.all(
      checks.map((check) => this.store.add(rateLimitKey(check), now)),
    );
  }

  /** check + consume. Hits are recorded only when allowed. */
  async limit(checks: readonly RateLimitCheck[]) {
    const decision = await this.check(checks);
    const ids = decision.allowed ? await this.consume(checks) : [];
    return { decision, ids };
  }

  release(ids: number[]) {
    return this.store.remove(ids);
  }

  reset(check: RateLimitCheck) {
    return this.store.clear(rateLimitKey(check));
  }
}

export function createMemoryRateLimitStore(): RateLimitStore {
  let nextId = 1;
  const events = new Map<number, { key: string; at: number }>();
  return {
    async timestampsSince(key, since) {
      return [...events.values()]
        .filter((e) => e.key === key && e.at > since)
        .map((e) => e.at);
    },
    async add(key, at) {
      const id = nextId++;
      events.set(id, { key, at });
      return id;
    },
    async remove(ids) {
      ids.forEach((id) => events.delete(id));
    },
    async clear(key) {
      for (const [id, e] of events) if (e.key === key) events.delete(id);
    },
    async prune(before) {
      for (const [id, e] of events) if (e.at < before) events.delete(id);
    },
  };
}
