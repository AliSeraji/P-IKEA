import "server-only";
import { hash, verify } from "@node-rs/argon2";

const OPTIONS = { memoryCost: 19456, timeCost: 2, parallelism: 1 } as const;

let dummyHash: Promise<string> | undefined;

export function hashPin(pin: string) {
  return hash(pin, OPTIONS);
}

/** Verifies against a dummy hash when there is no account, so response time doesn't reveal registration. */
export async function verifyPin(
  pinHash: string | null,
  pin: string,
): Promise<boolean> {
  dummyHash ??= hash("not-a-real-pin", OPTIONS);
  const target = pinHash ?? (await dummyHash);
  const valid = await verify(target, pin).catch(() => false);
  return pinHash !== null && valid;
}
